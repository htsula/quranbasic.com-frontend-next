import { test, expect } from '@playwright/test';

import Homepage from '@/tests/POM/home-page';
import { getChapterContainerTestId, getJuzContainerTestId, TestId } from '@/tests/test-ids';

let homePage: Homepage;

test.beforeEach(async ({ page, context }) => {
  homePage = new Homepage(page, context);
});

test(
  'Last visited ayah is displayed on the homepage and clicking it takes the user to the ayah',
  { tag: ['@slow', '@homepage', '@persistence'] },
  async ({ page, isMobile }) => {
    // Go to ayah 5:10
    await homePage.goTo('/5:10');

    if (isMobile) {
      await page.waitForTimeout(1500);
      await page.mouse.wheel(0, 100);
    }

    await expect
      .poll(async () => {
        const readingTracker = await homePage.getPersistedValue('readingTracker');
        return readingTracker?.lastReadVerse?.verseKey;
      })
      .toBe('5:10');

    // Go to homepage
    await homePage.goTo();

    // Make sure the last visited ayah is displayed on the homepage
    const lastVisitedAyah = page.getByTestId(TestId.CHAPTER_CARD);
    await expect(lastVisitedAyah).toBeVisible();
    const text = await lastVisitedAyah.textContent();
    expect(text).toContain("5. Al-Ma'idah");
    expect(text).toContain('10');

    // Click on the last visited ayah link
    await Promise.all([
      page.waitForURL('**/5?startingVerse=10', { waitUntil: 'networkidle' }),
      lastVisitedAyah.click(),
    ]);
  },
);

test('Community section appears with at least 1 item', async ({ page }) => {
  await homePage.goTo();

  const communitySection = page.getByTestId(TestId.COMMUNITY_SECTION);
  await expect(communitySection).toBeVisible();

  const items = communitySection.getByRole('link');
  expect(await items.count()).toBeGreaterThanOrEqual(1);
});

test('Surah is selected by default', { tag: ['@smoke'] }, async ({ page }) => {
  await homePage.goTo();

  const tabContainer = page.getByTestId(TestId.TABS_CONTAINER);
  // Make sure the Surah tab is selected by default
  expect(await tabContainer.getAttribute('data-selectedtab')).toBe('surah');
});

test('All 114 surahs are displayed in the surah list', async ({ page }) => {
  await homePage.goTo();

  const chapterAndJuzList = page.getByTestId(TestId.CHAPTER_AND_JUZ_LIST);

  await expect(chapterAndJuzList.getByTestId(getChapterContainerTestId(1))).toBeVisible();
  await expect(chapterAndJuzList.getByTestId(getChapterContainerTestId(114))).toBeVisible();
});

test('All 30 juz are displayed when switching to the juz tab', async ({ page }) => {
  await homePage.goTo();

  const tabContainer = page.getByTestId(TestId.TABS_CONTAINER);
  const juzTab = tabContainer.getByText('Juz');
  await juzTab.click();

  await expect(tabContainer).toHaveAttribute('data-selectedtab', 'juz');

  await expect(page.getByTestId(getJuzContainerTestId(1))).toBeVisible();
  await expect(page.getByTestId(getJuzContainerTestId(30))).toBeVisible();

  // Juz 1 container should have 3 links: juz link + surahs 1 and 2
  const juz1Container = page.getByTestId(getJuzContainerTestId(1));
  const links = juz1Container.getByRole('link');
  expect(await links.count()).toBe(3);

  // Juz 30 container should have 38 links (surahs from 78 to 114 + juz link)
  const juz30Container = page.getByTestId(getJuzContainerTestId(30));
  const links30 = juz30Container.getByRole('link');
  expect(await links30.count()).toBe(38);
});

test('All 114 surahs are displayed according to the revelation order when switching to the revelation tab', async ({
  page,
}) => {
  await homePage.goTo();

  const tabContainer = page.getByTestId(TestId.TABS_CONTAINER);
  const revelationTab = tabContainer.getByText('Revelation Order');
  await revelationTab.click();

  await expect(tabContainer).toHaveAttribute('data-selectedtab', 'revelation_order');

  await expect(page.getByText("Al-'Alaq")).toBeVisible(); // Al-Alaq, first revealed surah
  await expect(page.getByText('An-Nasr')).toBeVisible(); // An-Nasr, last revealed surah

  const firstChapter = page.getByText("Al-'Alaq");
  const lastChapter = page.getByText('An-Nasr');

  // Ensure the first revealed chapter appears before the last revealed chapter
  const firstChapterBoundingBox = await firstChapter.boundingBox();
  const lastChapterBoundingBox = await lastChapter.boundingBox();
  expect(firstChapterBoundingBox!.y).toBeLessThan(lastChapterBoundingBox!.y);
});

test('Popular button shows the popular surahs/verses', { tag: ['@homepage'] }, async ({ page }) => {
  await homePage.goTo();

  const popularButton = page.getByTestId(TestId.POPULAR_BUTTON);
  await expect(popularButton).toBeVisible();
  await popularButton.click();

  const dropdownContainer = page.getByTestId(TestId.QUICK_LINKS);
  await expect(dropdownContainer).toBeVisible();

  const items = dropdownContainer.getByRole('link');
  expect(await items.count()).toBeGreaterThanOrEqual(3);
});
