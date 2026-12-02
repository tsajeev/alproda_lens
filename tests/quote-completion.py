import asyncio
import re
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        errors=[]
        page.on('pageerror', lambda error: errors.append(str(error)))
        await page.goto('http://localhost:8080/contact', wait_until='load')
        await page.evaluate('window.testEvents = []; window.__lovableEvents = {track: (name, props) => {window.testEvents.push({name, props}); return null;}}')
        await page.get_by_role('button', name=re.compile('Wedding')).click()
        await page.get_by_label('Event date', exact=True).fill('2027-06-15')
        await page.get_by_role('button', name='OK', exact=True).click()
        await page.get_by_label('Event location').fill('Toronto')
        await page.get_by_role('button', name='OK', exact=True).click()
        await page.get_by_role('button', name=re.compile('4 hours')).click()
        await page.get_by_role('button', name='See my estimate').click()
        assert await page.evaluate('window.testEvents.length') == 0, 'Invalid form tracked'
        await page.get_by_label('Your name').fill('Test Visitor')
        await page.get_by_label('Email', exact=True).fill('visitor@example.com')
        await page.get_by_role('button', name='See my estimate').click()
        await page.get_by_text('Sample total', exact=True).wait_for()
        events = await page.evaluate('window.testEvents'); print('Captured test event:', events); assert len(events) == 1 and events[0]['name'] == 'project.quote_estimate_reached' and not events[0].get('props')
        await page.screenshot(path='/tmp/browser/quote-tracking/completed.png')
        await page.get_by_role('button', name='Edit answers').click()
        await page.get_by_role('navigation', name='Quote progress').get_by_role('button', name='Estimate').click()
        await page.get_by_text('Sample total', exact=True).wait_for()
        assert await page.evaluate('window.testEvents.length') == 1, 'Revisit double-counted'
        await page.get_by_role('button', name='Start over').click()
        await page.get_by_role('button', name=re.compile('Wedding')).click()
        await page.get_by_label('Event date', exact=True).fill('2027-06-16')
        await page.get_by_role('button', name='OK', exact=True).click()
        await page.get_by_label('Event location').fill('Toronto')
        await page.get_by_role('button', name='OK', exact=True).click()
        await page.get_by_role('button', name=re.compile('4 hours')).click()
        await page.get_by_label('Your name').fill('Test Visitor')
        await page.get_by_label('Email', exact=True).fill('visitor@example.com')
        await page.get_by_role('button', name='Next question', exact=True).click()
        await page.get_by_text('Sample total', exact=True).wait_for()
        assert await page.evaluate('window.testEvents.length') == 2, 'New flow not tracked'
        assert not errors, errors
        print('PASS: invalid submission not counted; completed estimate counted without personal data; revisit not double-counted; new flow counted via next arrow; no runtime errors.')
        await browser.close()

asyncio.run(main())
