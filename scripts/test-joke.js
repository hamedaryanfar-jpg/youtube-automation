#!/usr/bin/env node

/**
 * Test Joke Generator
 */

import dotenv from 'dotenv';
import { testJokeGenerator } from '../src/joke-generator.js';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
    console.error('❌ Error: GEMINI_API_KEY not found in .env file');
    console.log('\n📝 برای دریافت API Key:');
    console.log('https://makersuite.google.com/app/apikey');
    process.exit(1);
}

console.log('🧪 Testing Joke Generator...\n');

async function test() {
    try {
        for (let i = 0; i < 3; i++) {
            console.log(`\n🎲 Test ${i + 1}/3:`);
            await testJokeGenerator(GEMINI_API_KEY);

            if (i < 2) {
                console.log('\n⏳ Waiting 2 seconds...');
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }

        console.log('\n✅ All tests completed!');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        process.exit(1);
    }
}

test();
