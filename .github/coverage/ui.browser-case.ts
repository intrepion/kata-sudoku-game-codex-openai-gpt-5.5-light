import {test,expect} from '../.github/coverage/browser-fixture.mjs';
import {STARTER_PUZZLES} from '../src/starter-bank';

test('keyboard editing, timer pause and malformed saved state recovery',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('ninefold-daily-state-v1','{broken'));
 await page.clock.install({time:new Date('2026-06-15T12:00:00Z')});
 await page.goto('/app.html');
 await page.keyboard.press('5');
 await page.getByRole('button',{name:'Easy',exact:true}).click();
 const editable=page.locator('[data-cell]:enabled').first();
 await page.keyboard.press('Backspace');
 await page.keyboard.press('4');
 await editable.click();
 await expect(editable).toHaveText('4');
 await page.keyboard.press('Backspace');
 await expect(editable).toHaveText('');
 await page.keyboard.press('n');
 await page.keyboard.press('3');
 await expect(editable).toHaveText('3');
 await page.keyboard.press('3');
 await expect(editable).toHaveText('');
 await page.keyboard.press('3');
 await page.keyboard.press('Delete');
 await expect(editable).toHaveText('');
 await page.keyboard.press('n');
 await page.getByRole('button',{name:'Settings'}).click();
 await page.getByRole('checkbox',{name:'Auto note cleanup'}).uncheck();
 await page.keyboard.press('7');
 await expect(editable).toHaveText('7');
 await page.getByRole('button',{name:'Check puzzle'}).click();
 await expect(page.getByText('In progress',{exact:true})).toBeVisible();
 await page.clock.runFor(1100);
 const timer=page.locator('[data-timer]');
 const before=await timer.innerText();
 expect(before).not.toBe('0:00');
 await page.keyboard.press('Escape');
 await expect(page.getByText('Paused',{exact:true})).toBeVisible();
 await page.clock.runFor(2200);
 await expect(timer).toHaveText(before);
 await page.getByRole('button',{name:'Resume',exact:true}).click();
 await page.clock.runFor(1100);
 await expect(timer).not.toHaveText(before);
});

test('solves a daily puzzle and records the streak once',async({page})=>{
 const date=new Date(2026,5,15,12);
 await page.clock.setFixedTime(date);
 await page.goto('/app.html');
 await page.getByRole('button',{name:'Daily puzzle',exact:true}).click();
 const day=Math.floor(Date.UTC(2026,5,15)/86400000);
 const puzzle=STARTER_PUZZLES[day%STARTER_PUZZLES.length];
 for(const [i,given] of [...puzzle.givens].entries()){
  if(given!=='0'&&given!=='.')continue;
  const cell=page.locator('[data-cell="'+i+'"]');
  await cell.focus();
  await page.keyboard.press(String(puzzle.solution[i]));
 }
 await expect(page.getByText('Complete',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Check puzzle'}).click();
 await page.getByRole('button',{name:'Change puzzle'}).click();
 const stats=page.locator('[aria-label="Stats"]');
 await expect(stats.locator('dd')).toHaveText(['1','1','1']);
});
