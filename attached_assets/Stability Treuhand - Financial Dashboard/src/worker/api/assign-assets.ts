import { Hono } from 'hono';

interface Env {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Env }>();

// Assign assets to a client
app.post('/', async (c) => {
  try {
    const { client_user_id, asset_type, asset_ids, assignment_amount, assignment_quantity } = await c.req.json();

    if (!client_user_id || !asset_type || !asset_ids || !Array.isArray(asset_ids)) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const db = c.env.DB;

    // Verify client exists and is active
    const clientCheck = await db.prepare(`
      SELECT user_id, account_status FROM user_profiles 
      WHERE user_id = ? AND role = 'client'
    `).bind(client_user_id).first();

    if (!clientCheck) {
      return c.json({ error: 'Client not found' }, 404);
    }

    if (clientCheck.account_status !== 'active') {
      return c.json({ error: 'Client account is not active' }, 400);
    }

    // Initialize or update client balance
    const existingBalance = await db.prepare(`
      SELECT * FROM client_balances WHERE user_id = ?
    `).bind(client_user_id).first();

    if (!existingBalance) {
      await db.prepare(`
        INSERT INTO client_balances (user_id, cash_balance, available_balance, portfolio_value, total_equity)
        VALUES (?, ?, ?, 0, ?)
      `).bind(client_user_id, assignment_amount || 1000, assignment_amount || 1000, assignment_amount || 1000).run();
    } else {
      // Add to existing balance
      await db.prepare(`
        UPDATE client_balances 
        SET cash_balance = cash_balance + ?, 
            available_balance = available_balance + ?,
            total_equity = total_equity + ?,
            last_updated = CURRENT_TIMESTAMP
        WHERE user_id = ?
      `).bind(assignment_amount || 1000, assignment_amount || 1000, assignment_amount || 1000, client_user_id).run();
    }

    // Process each asset based on type
    for (const asset_id of asset_ids) {
      let assetInfo: Record<string, unknown> | null = null;
      let symbol = '';
      let price = 0;

      // Get asset information based on type
      switch (asset_type) {
        case 'stocks':
          assetInfo = await db.prepare(`
            SELECT stock_symbol, current_price FROM stocks WHERE id = ?
          `).bind(asset_id).first();
          if (assetInfo) {
            symbol = assetInfo.stock_symbol;
            price = assetInfo.current_price;
          }
          break;
        
        case 'forex':
          assetInfo = await db.prepare(`
            SELECT pair_symbol, current_rate FROM forex_pairs WHERE id = ?
          `).bind(asset_id).first();
          if (assetInfo) {
            symbol = assetInfo.pair_symbol;
            price = assetInfo.current_rate;
          }
          break;
        
        case 'commodities':
          assetInfo = await db.prepare(`
            SELECT commodity_symbol, current_price FROM commodities WHERE id = ?
          `).bind(asset_id).first();
          if (assetInfo) {
            symbol = assetInfo.commodity_symbol;
            price = assetInfo.current_price;
          }
          break;
        
        case 'ipo':
          assetInfo = await db.prepare(`
            SELECT stock_symbol, ipo_price FROM ipo_stocks WHERE id = ?
          `).bind(asset_id).first();
          if (assetInfo) {
            symbol = assetInfo.stock_symbol;
            price = assetInfo.ipo_price;
          }
          break;
        
        case 'crypto':
          assetInfo = await db.prepare(`
            SELECT crypto_symbol, price_per_unit FROM crypto_funding WHERE id = ?
          `).bind(asset_id).first();
          if (assetInfo) {
            symbol = assetInfo.crypto_symbol;
            price = assetInfo.price_per_unit;
          }
          break;
      }

      if (!assetInfo) {
        console.warn(`Asset ${asset_id} not found for type ${asset_type}`);
        continue;
      }

      // Check if position already exists
      const existingPosition = await db.prepare(`
        SELECT * FROM client_positions 
        WHERE user_id = ? AND asset_symbol = ? AND asset_type = ?
      `).bind(client_user_id, symbol, asset_type).first();

      if (existingPosition) {
        // Update existing position
        const oldQuantity = (existingPosition.quantity as number) || 0;
        const oldAveragePrice = (existingPosition.average_price as number) || 0;
        const newQuantity = oldQuantity + (assignment_quantity || 10);
        const newAveragePrice = ((oldAveragePrice * oldQuantity) + (price * (assignment_quantity || 10))) / newQuantity;
        const newMarketValue = newQuantity * price;

        await db.prepare(`
          UPDATE client_positions 
          SET quantity = ?, 
              average_price = ?, 
              current_price = ?,
              market_value = ?,
              unrealized_pnl = ? - (average_price * quantity),
              last_updated = CURRENT_TIMESTAMP
          WHERE id = ?
        `).bind(newQuantity, newAveragePrice, price, newMarketValue, newMarketValue, existingPosition.id).run();
      } else {
        // Create new position
        const marketValue = (assignment_quantity || 10) * price;
        
        await db.prepare(`
          INSERT INTO client_positions (
            user_id, asset_symbol, asset_type, position_type,
            quantity, average_price, current_price, market_value,
            unrealized_pnl, realized_pnl, status
          ) VALUES (?, ?, ?, 'long', ?, ?, ?, ?, 0, 0, 'open')
        `).bind(
          client_user_id, symbol, asset_type, 
          assignment_quantity || 10, price, price, marketValue
        ).run();
      }

      // Create initial trade record
      await db.prepare(`
        INSERT INTO client_trades (
          user_id, asset_symbol, asset_type, trade_type, order_type,
          quantity, price, total_amount, fees, status,
          execution_price, executed_quantity, remaining_quantity, filled_at
        ) VALUES (?, ?, ?, 'buy', 'market', ?, ?, ?, 0, 'filled', ?, ?, 0, CURRENT_TIMESTAMP)
      `).bind(
        client_user_id, symbol, asset_type,
        assignment_quantity || 10, price, (assignment_quantity || 10) * price,
        price, assignment_quantity || 10
      ).run();
    }

    return c.json({ 
      success: true, 
      message: `Successfully assigned ${asset_ids.length} ${asset_type} assets to client`,
      client_user_id,
      asset_type,
      assets_assigned: asset_ids.length
    });

  } catch (error) {
    console.error('Error assigning assets to client:', error);
    return c.json({ error: 'Failed to assign assets' }, 500);
  }
});

// Get client positions
app.get('/client/:user_id/positions', async (c) => {
  try {
    const user_id = c.req.param('user_id');
    const db = c.env.DB;

    const positions = await db.prepare(`
      SELECT * FROM client_positions 
      WHERE user_id = ? AND status = 'open'
      ORDER BY asset_type, asset_symbol
    `).bind(user_id).all();

    return c.json(positions.results);

  } catch (error) {
    console.error('Error fetching client positions:', error);
    return c.json({ error: 'Failed to fetch positions' }, 500);
  }
});

// Get client balance
app.get('/client/:user_id/balance', async (c) => {
  try {
    const user_id = c.req.param('user_id');
    const db = c.env.DB;

    const balance = await db.prepare(`
      SELECT * FROM client_balances WHERE user_id = ?
    `).bind(user_id).first();

    if (!balance) {
      // Create default balance if none exists
      await db.prepare(`
        INSERT INTO client_balances (user_id, cash_balance, available_balance, portfolio_value, total_equity)
        VALUES (?, 0, 0, 0, 0)
      `).bind(user_id).run();

      return c.json({
        user_id,
        cash_balance: 0,
        available_balance: 0,
        portfolio_value: 0,
        total_equity: 0,
        currency: 'USD'
      });
    }

    return c.json(balance);

  } catch (error) {
    console.error('Error fetching client balance:', error);
    return c.json({ error: 'Failed to fetch balance' }, 500);
  }
});

export default app;
