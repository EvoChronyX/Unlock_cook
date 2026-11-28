import { test, expect } from '@playwright/test'

test.describe('Suvai Voice-First Community E2E Journeys', () => {
  test('Home page loads with Suvai brand, tagline, and seed recipes', async ({ page }) => {
    await page.goto('/')

    // Check title and tagline
    await expect(page).toHaveTitle(/Suvai/)
    await expect(page.locator('text=Don\'t type. Don\'t film. Just speak.')).toBeVisible()

    // Check Speak Recipe action
    await expect(page.locator('text=Speak a Recipe Now')).toBeVisible()

    // Check Tamil and Hindi language pill filters
    await expect(page.locator('button:has-text("தமிழ்")')).toBeVisible()
    await expect(page.locator('button:has-text("हिन्दी")')).toBeVisible()

    // Verify seed recipes visible
    await expect(page.locator('text=Village Style Thakkali Poondu Rasam')).toBeVisible()
  })

  test('Recipe detail view opens and displays both audio modes', async ({ page }) => {
    await page.goto('/recipe/ta-rasam')

    // Recipe title
    await expect(page.locator('h1')).toContainText('Thakkali Poondu Rasam')

    // Mode 1: Original Spoken Voice
    await expect(page.locator('text=Original Spoken Voice')).toBeVisible()

    // Mode 2: Browser-Generated Speech with disclaimer
    await expect(page.locator('text=Browser-Generated Speech')).toBeVisible()

    // CTA to Start Cooking Mode
    await expect(page.locator('text=Start Cooking Mode (Hands-Free)')).toBeVisible()
  })

  test('Hands-free cooking mode navigates steps', async ({ page }) => {
    await page.goto('/recipe/ta-rasam/cook')

    // Step 1 visible
    await expect(page.locator('text=STEP 1')).toBeVisible()

    // Next step button advances to Step 2
    const nextBtn = page.locator('button:has-text("Next Step")')
    await expect(nextBtn).toBeVisible()
    await nextBtn.click()

    await expect(page.locator('text=STEP 2')).toBeVisible()
  })

  test('Rankings leaderboard displays Top Rated, Most Cooked, and Trending', async ({ page }) => {
    await page.goto('/rankings')

    await expect(page.locator('h1')).toContainText('Indian Kitchen Rankings')
    await expect(page.locator('button:has-text("Top Rated")')).toBeVisible()
    await expect(page.locator('button:has-text("Most Cooked")')).toBeVisible()
    await expect(page.locator('button:has-text("Trending")')).toBeVisible()
  })

  test('Publishing wizard guides cook through voice-first flow', async ({ page }) => {
    await page.goto('/share')

    await expect(page.locator('text=Choose Your Speaking Language')).toBeVisible()
    await expect(page.locator('button:has-text("தமிழ் (Tamil)")')).toBeVisible()
  })
})
