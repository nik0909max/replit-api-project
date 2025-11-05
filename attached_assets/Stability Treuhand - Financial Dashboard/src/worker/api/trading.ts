import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import z from "zod";

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

// Execute stock trade
app.post(
  "/trade",
  zValidator(
    "json",
    z.object({
      asset_symbol: z.string(),
      asset_type: z.enum(['stock', 'crypto', 'forex', 'commodity', 'ipo']),
      trade_type: z.enum(['buy', 'sell']),
      order_type: z.enum(['market', 'limit']),
      quantity: z.number().positive(),
      price: z.number().positive().optional(),
      user_id: z.string(),
    })
  ),
  async (c) => {
    try {
      const tradeData = c.req.valid("json");
      
      // Get current market price based on asset type
      let currentPrice = tradeData.price || 0;
      let assetName = tradeData.asset_symbol;
      
      if (tradeData.asset_type === 'stock') {
        const stock = await c.env.DB.prepare(
          "SELECT current_price, stock_name FROM stocks WHERE stock_symbol = ?"
        ).bind(tradeData.asset_symbol).first();
        
        if (!stock) {
          return c.json({ error: "Stock not found" }, 404);
        }
        
        currentPrice = tradeData.order_type === 'limit' ? (tradeData.price || (stock.current_price as number)) : (stock.current_price as number);
        assetName = stock.stock_name as string;
      } else if (tradeData.asset_type === 'ipo') {
        const ipo = await c.env.DB.prepare(
          "SELECT ipo_price, current_price, company_name FROM ipo_stocks WHERE stock_symbol = ?"
        ).bind(tradeData.asset_symbol).first();
        
        if (!ipo) {
          return c.json({ error: "IPO not found" }, 404);
        }
        
        currentPrice = tradeData.order_type === 'limit' ? (tradeData.price || (ipo.current_price as number) || (ipo.ipo_price as number)) : ((ipo.current_price as number) || (ipo.ipo_price as number));
        assetName = ipo.company_name as string;
      } else if (tradeData.asset_type === 'forex') {
        const pair = await c.env.DB.prepare(
          "SELECT current_rate, pair_name FROM forex_pairs WHERE pair_symbol = ?"
        ).bind(tradeData.asset_symbol).first();
        
        if (pair) {
          currentPrice = tradeData.order_type === 'limit' ? (tradeData.price || (pair.current_rate as number)) : (pair.current_rate as number);
          assetName = pair.pair_name as string;
        }
      } else if (tradeData.asset_type === 'commodity') {
        const commodity = await c.env.DB.prepare(
          "SELECT current_price, commodity_name FROM commodities WHERE commodity_symbol = ?"
        ).bind(tradeData.asset_symbol).first();
        
        if (commodity) {
          currentPrice = tradeData.order_type === 'limit' ? (tradeData.price || (commodity.current_price as number)) : (commodity.current_price as number);
          assetName = commodity.commodity_name as string;
        }
      }
      
      const totalAmount = tradeData.quantity * currentPrice;
      const fees = totalAmount * 0.001; // 0.1% trading fee
      const netAmount = tradeData.trade_type === 'buy' ? totalAmount + fees : totalAmount - fees;
      
      // Check user balance for buy orders
      if (tradeData.trade_type === 'buy') {
        const balance = await c.env.DB.prepare(
          "SELECT available_balance FROM client_balances WHERE user_id = ?"
        ).bind(tradeData.user_id).first();
        
        if (!balance || ((balance.available_balance as number) || 0) < netAmount) {
          return c.json({ error: "Insufficient funds" }, 400);
        }
      }
      
      // Check position for sell orders
      if (tradeData.trade_type === 'sell') {
        const position = await c.env.DB.prepare(
          "SELECT quantity FROM client_positions WHERE user_id = ? AND asset_symbol = ? AND asset_type = ? AND status = 'open'"
        ).bind(tradeData.user_id, tradeData.asset_symbol, tradeData.asset_type).first();
        
        if (!position || ((position.quantity as number) || 0) < tradeData.quantity) {
          return c.json({ error: "Insufficient shares to sell" }, 400);
        }
      }
      
      // Create trade record
      const tradeResult = await c.env.DB.prepare(
        `INSERT INTO client_trades 
         (user_id, asset_symbol, asset_type, trade_type, order_type, quantity, price, total_amount, 
          fees, status, execution_price, executed_quantity, remaining_quantity, filled_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'filled', ?, ?, 0, datetime('now'), datetime('now'), datetime('now'))`
      ).bind(
        tradeData.user_id,
        tradeData.asset_symbol,
        tradeData.asset_type,
        tradeData.trade_type,
        tradeData.order_type,
        tradeData.quantity,
        currentPrice,
        totalAmount,
        fees,
        currentPrice,
        tradeData.quantity
      ).run();
      
      if (!tradeResult.success) {
        throw new Error("Failed to create trade record");
      }
      
      // Update or create position
      const existingPosition = await c.env.DB.prepare(
        "SELECT * FROM client_positions WHERE user_id = ? AND asset_symbol = ? AND asset_type = ? AND status = 'open'"
      ).bind(tradeData.user_id, tradeData.asset_symbol, tradeData.asset_type).first();
      
      if (tradeData.trade_type === 'buy') {
        if (existingPosition) {
          // Update existing position
          const newQuantity = ((existingPosition.quantity as number) || 0) + tradeData.quantity;
          const newAveragePrice = (((existingPosition.quantity as number) || 0) * ((existingPosition.average_price as number) || 0) + tradeData.quantity * currentPrice) / newQuantity;
          const newMarketValue = newQuantity * currentPrice;
          const newUnrealizedPnl = (currentPrice - newAveragePrice) * newQuantity;
          
          await c.env.DB.prepare(
            `UPDATE client_positions 
             SET quantity = ?, average_price = ?, current_price = ?, market_value = ?, 
                 unrealized_pnl = ?, last_updated = datetime('now'), updated_at = datetime('now')
             WHERE id = ?`
          ).bind(newQuantity, newAveragePrice, currentPrice, newMarketValue, newUnrealizedPnl, existingPosition.id).run();
        } else {
          // Create new position
          const marketValue = tradeData.quantity * currentPrice;
          
          await c.env.DB.prepare(
            `INSERT INTO client_positions 
             (user_id, asset_symbol, asset_type, position_type, quantity, average_price, current_price, 
              market_value, unrealized_pnl, status, last_updated, created_at, updated_at)
             VALUES (?, ?, ?, 'long', ?, ?, ?, ?, 0, 'open', datetime('now'), datetime('now'), datetime('now'))`
          ).bind(
            tradeData.user_id,
            tradeData.asset_symbol,
            tradeData.asset_type,
            tradeData.quantity,
            currentPrice,
            currentPrice,
            marketValue
          ).run();
        }
        
        // Update balance - deduct cash
        await c.env.DB.prepare(
          `UPDATE client_balances 
           SET available_balance = available_balance - ?, 
               cash_balance = cash_balance - ?,
               last_updated = datetime('now'), updated_at = datetime('now')
           WHERE user_id = ?`
        ).bind(netAmount, netAmount, tradeData.user_id).run();
        
      } else { // sell
        if (existingPosition) {
          const newQuantity = ((existingPosition.quantity as number) || 0) - tradeData.quantity;
          const realizedPnl = (currentPrice - ((existingPosition.average_price as number) || 0)) * tradeData.quantity;
          
          if (newQuantity <= 0) {
            // Close position
            await c.env.DB.prepare(
              `UPDATE client_positions 
               SET quantity = 0, status = 'closed', realized_pnl = realized_pnl + ?, 
                   last_updated = datetime('now'), updated_at = datetime('now')
               WHERE id = ?`
            ).bind(realizedPnl, existingPosition.id).run();
          } else {
            // Reduce position
            const newMarketValue = newQuantity * currentPrice;
            const newUnrealizedPnl = (currentPrice - ((existingPosition.average_price as number) || 0)) * newQuantity;
            
            await c.env.DB.prepare(
              `UPDATE client_positions 
               SET quantity = ?, current_price = ?, market_value = ?, 
                   unrealized_pnl = ?, realized_pnl = realized_pnl + ?,
                   last_updated = datetime('now'), updated_at = datetime('now')
               WHERE id = ?`
            ).bind(newQuantity, currentPrice, newMarketValue, newUnrealizedPnl, realizedPnl, existingPosition.id).run();
          }
        }
        
        // Update balance - add cash
        await c.env.DB.prepare(
          `UPDATE client_balances 
           SET available_balance = available_balance + ?, 
               cash_balance = cash_balance + ?,
               last_updated = datetime('now'), updated_at = datetime('now')
           WHERE user_id = ?`
        ).bind(netAmount, netAmount, tradeData.user_id).run();
      }
      
      // Update portfolio value
      const portfolioValue = await c.env.DB.prepare(
        `SELECT SUM(market_value) as total_value 
         FROM client_positions 
         WHERE user_id = ? AND status = 'open'`
      ).bind(tradeData.user_id).first();
      
      const updatedBalance = await c.env.DB.prepare(
        "SELECT cash_balance FROM client_balances WHERE user_id = ?"
      ).bind(tradeData.user_id).first();
      
      const totalEquity = ((updatedBalance?.cash_balance as number) || 0) + ((portfolioValue?.total_value as number) || 0);
      
      await c.env.DB.prepare(
        `UPDATE client_balances 
         SET portfolio_value = ?, total_equity = ?, last_updated = datetime('now'), updated_at = datetime('now')
         WHERE user_id = ?`
      ).bind(portfolioValue?.total_value || 0, totalEquity, tradeData.user_id).run();
      
      return c.json({
        success: true,
        message: `${tradeData.trade_type.charAt(0).toUpperCase() + tradeData.trade_type.slice(1)} order executed successfully`,
        trade: {
          id: tradeResult.meta?.last_row_id,
          asset_symbol: tradeData.asset_symbol,
          asset_name: assetName,
          trade_type: tradeData.trade_type,
          quantity: tradeData.quantity,
          price: currentPrice,
          total_amount: totalAmount,
          fees: fees,
          net_amount: netAmount
        }
      }, 201);
      
    } catch (error) {
      console.error("Error executing trade:", error);
      return c.json({ error: "Failed to execute trade" }, 500);
    }
  }
);

// Get trade quote (preview)
app.post(
  "/quote",
  zValidator(
    "json",
    z.object({
      asset_symbol: z.string(),
      asset_type: z.enum(['stock', 'crypto', 'forex', 'commodity', 'ipo']),
      trade_type: z.enum(['buy', 'sell']),
      quantity: z.number().positive(),
      user_id: z.string(),
    })
  ),
  async (c) => {
    try {
      const quoteData = c.req.valid("json");
      
      // Get current market price based on asset type
      let currentPrice = 0;
      let assetName = quoteData.asset_symbol;
      let available = true;
      
      if (quoteData.asset_type === 'stock') {
        const stock = await c.env.DB.prepare(
          "SELECT current_price, stock_name, is_hidden_from_clients FROM stocks WHERE stock_symbol = ?"
        ).bind(quoteData.asset_symbol).first();
        
        if (!stock) {
          return c.json({ error: "Stock not found" }, 404);
        }
        
        currentPrice = stock.current_price as number;
        assetName = stock.stock_name as string;
        available = !stock.is_hidden_from_clients;
      } else if (quoteData.asset_type === 'ipo') {
        const ipo = await c.env.DB.prepare(
          "SELECT ipo_price, current_price, company_name, status FROM ipo_stocks WHERE stock_symbol = ?"
        ).bind(quoteData.asset_symbol).first();
        
        if (!ipo) {
          return c.json({ error: "IPO not found" }, 404);
        }
        
        currentPrice = (ipo.current_price as number) || (ipo.ipo_price as number);
        assetName = ipo.company_name as string;
        available = ipo.status === 'active';
      }
      
      if (!available) {
        return c.json({ error: "Asset not available for trading" }, 400);
      }
      
      const totalAmount = quoteData.quantity * currentPrice;
      const fees = totalAmount * 0.001; // 0.1% trading fee
      const netAmount = quoteData.trade_type === 'buy' ? totalAmount + fees : totalAmount - fees;
      
      // Check user balance for buy orders
      if (quoteData.trade_type === 'buy') {
        const balance = await c.env.DB.prepare(
          "SELECT available_balance FROM client_balances WHERE user_id = ?"
        ).bind(quoteData.user_id).first();
        
        if (!balance || ((balance.available_balance as number) || 0) < netAmount) {
          return c.json({
            error: "Insufficient funds",
            required: netAmount,
            available: (balance?.available_balance as number) || 0
          }, 400);
        }
      }
      
      // Check position for sell orders
      if (quoteData.trade_type === 'sell') {
        const position = await c.env.DB.prepare(
          "SELECT quantity FROM client_positions WHERE user_id = ? AND asset_symbol = ? AND asset_type = ? AND status = 'open'"
        ).bind(quoteData.user_id, quoteData.asset_symbol, quoteData.asset_type).first();
        
        if (!position || ((position.quantity as number) || 0) < quoteData.quantity) {
          return c.json({
            error: "Insufficient shares to sell",
            required: quoteData.quantity,
            available: (position?.quantity as number) || 0
          }, 400);
        }
      }
      
      return c.json({
        success: true,
        quote: {
          asset_symbol: quoteData.asset_symbol,
          asset_name: assetName,
          trade_type: quoteData.trade_type,
          quantity: quoteData.quantity,
          price: currentPrice,
          total_amount: totalAmount,
          fees: fees,
          net_amount: netAmount,
          fee_percentage: 0.1
        }
      });
      
    } catch (error) {
      console.error("Error generating quote:", error);
      return c.json({ error: "Failed to generate quote" }, 500);
    }
  }
);

// Cancel trade order
app.delete("/:tradeId", async (c) => {
  try {
    const tradeId = c.req.param("tradeId");
    
    // Get trade details
    const trade = await c.env.DB.prepare(
      "SELECT * FROM client_trades WHERE id = ? AND status IN ('pending', 'partial')"
    ).bind(tradeId).first();
    
    if (!trade) {
      return c.json({ error: "Trade not found or cannot be cancelled" }, 404);
    }
    
    // Update trade status
    await c.env.DB.prepare(
      "UPDATE client_trades SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?"
    ).bind(tradeId).run();
    
    return c.json({ message: "Trade cancelled successfully" });
    
  } catch (error) {
    console.error("Error cancelling trade:", error);
    return c.json({ error: "Failed to cancel trade" }, 500);
  }
});

export default app;
