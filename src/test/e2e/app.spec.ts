import { test, expect } from '@playwright/test'

test.describe('Suvai application shell', () => {
  test('home renders recipe search and language filters', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/Suvai/)
    await expect(page.getByPlaceholder('Search dishes, spices, ingredients...')).toBeVisible()
    await expect(page.getByRole('button', { name: 'தமிழ்' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'हिन्दी' })).toBeVisible()
    await expect(page.getByText('Top-Notch Table')).toBeVisible()
  })

  test('rankings shows database-backed ranking tabs', async ({ page }) => {
    await page.goto('/rankings')

    await expect(page.getByRole('heading', { name: 'Indian Kitchen Rankings' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Top Rated/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Most Cooked/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Trending/ })).toBeVisible()
  })

  test('login offers email and Google sign-in', async ({ page }) => {
    await page.goto('/login')

    await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible()
    await expect(page.getByLabel('Email Address')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible()
  })

  test('share page requires a real signed-in chef account', async ({ page }) => {
    await page.goto('/share')

    await expect(page.getByRole('heading', { name: 'Sign In Required' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Sign In / Sign Up' })).toBeVisible()
  })

  test('kitchen prompts visitors to sign in', async ({ page }) => {
    await page.goto('/kitchen')

    await expect(page.getByText('Sign in to see your kitchen')).toBeVisible()
  })
})
