import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

console.log('🔑 Supabase URL:', process.env.VITE_SUPABASE_URL);
console.log('🔑 Using Anon Key:', process.env.VITE_SUPABASE_ANON_KEY?.slice(0, 10) + '...');

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

const testRegistration = async () => {
  console.log('🔄 Testing Supabase registration...');

  const email = `test${Date.now()}@gmail.com`;
  const password = 'Test@12345';

  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    console.error('❌ Registration failed:', error.message);
    console.error('🔍 Full Error Object:', error);
  } else {
    console.log('✅ Registration successful:', data);
  }
};

testRegistration();

