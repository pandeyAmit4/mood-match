import 'dotenv/config'
import { queryRecommendations } from '../lib/supabase'

async function main() {
  try {
    console.log('Querying recommendations for stimulation=50, mood=50, brainPower=50 (safeMode=false)')
    const items = await queryRecommendations(50, 50, 50, 12, false)
    console.log('Returned', items.length, 'items')
    console.dir(items.slice(0, 3), { depth: 3 })

    console.log('Querying recommendations for stimulation=50, mood=50, brainPower=50 (safeMode=true)')
    const itemsSafe = await queryRecommendations(50, 50, 50, 12, true)
    console.log('Returned (safe) ', itemsSafe.length, 'items')
    console.dir(itemsSafe.slice(0, 3), { depth: 3 })

    console.log('Query targeting high-energy (92,40,45) expecting Die Hard (safeMode=false)')
    const targeted = await queryRecommendations(92, 40, 45, 12, false)
    console.log('Returned (targeted):', targeted.map(t => t.title).slice(0, 5))

    console.log('Query targeting high-energy (92,40,45) (safeMode=true) should exclude violent ones')
    const targetedSafe = await queryRecommendations(92, 40, 45, 12, true)
    console.log('Returned (targeted, safe):', targetedSafe.map(t => t.title).slice(0, 5))

    console.log('Query filtering for type=movie (should only return movies)')
    const movies = await queryRecommendations(50, 50, 50, 12, false, undefined, 'movie')
    console.log('Movies (sample):', movies.map(m => `${m.title}:${m.type}`).slice(0, 5))

    console.log('Query searching for title q=Die Hard (should match locally or via API)')
    const diehard = await queryRecommendations(50, 50, 50, 12, false, 'Die Hard')
    console.log('Find Die Hard:', diehard.map(i => i.title))
  } catch (e) {
    console.error('Query failed', e)
  }
}

main()
