import { createClient } from '@supabase/supabase-js';

// Initialize the Supabase client - replace these with your actual Supabase credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create a single supabase client for interacting with your database
export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Fetch a random market question from the market_allData table
 * @returns {Promise<Object|null>} A market question object or null if none found
 */
export async function getRandomMarketQuestion() {
  try {
    const { data, error } = await supabase
      .from('market_allData')
      .select('market, question, yes_token_supply, no_token_supply, extra_data')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (error) {
      console.error('Error fetching market question:', error);
      return null;
    }
    
    if (data && data.length > 0) {
      // Get a random question from the results
      const randomIndex = Math.floor(Math.random() * data.length);
      return data[randomIndex];
    }
    
    return null;
  } catch (error) {
    console.error('Error in getRandomMarketQuestion:', error);
    return null;
  }
}

/**
 * Format token supply values for display (e.g., convert to dollars)
 * @param {number} supply - The token supply value
 * @returns {string} Formatted value with $ prefix
 */
export function formatTokenSupply(supply) {
  // Assuming the supply needs to be formatted as a dollar amount
  return `$${(parseFloat(supply) / 100).toFixed(2)}`;
}
