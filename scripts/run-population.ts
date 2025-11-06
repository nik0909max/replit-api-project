// scripts/run-population.ts
async function runPopulation() {
  console.log('🚀 Triggering database population...');
  try {
    const response = await fetch('http://127.0.0.1:5000/api/dev/populate-db', {
      method: 'POST',
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('❌ Population script failed:', result);
      process.exit(1);
    }

    console.log('✅ Database population triggered successfully:', result.message);
  } catch (error) {
    console.error('❌ Error calling population endpoint:', error);
    process.exit(1);
  }
}

runPopulation();