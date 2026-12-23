export const englishLevelNames=[
 'First Move','Set Up First','Reveal the Key Card','Make Room','Open Up Space',
 'Move a Sequence','Reveal Hidden Cards','Use the Stock','Choose an Empty Column','Clear the Order',
 'Chain Moves','Pass the Sequence','Buried Cards','Two-Way Moves','Stock and Tableau',
 'Break the Chain','Plan a Landing','Shift a Long Run','Change the Order','Free the Key Card',
 'Multiple Paths','Keep Room to Move','Cycle the Stock','Peel Back Layers','Deep Maneuvers',
 'Plan Ahead','Balance Your Resources','A Tricky Stock','Weigh Your Options','Final Challenge'
];
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const time=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n)%60).padStart(2,'0')}`;
export function victoryContent({mode='endgame',level=0,title='',seconds=0,count=0,last=false,allFinished=false,language='en',date='',difficulty='Standard',sample=false}){
 const en=language==='en',name=mode==='endgame'?(en?`Level ${level+1} - ${sample?'Make Room':englishLevelNames[level]||'Endgame'}`:`第 ${level+1} 关 · ${title}`):mode==='daily'?(en?`${date} · Daily Challenge`:`${date} · 每日挑战`):(en?`${difficulty} Game`:({Easy:'简单',Standard:'标准',Hard:'困难'}[difficulty]||'标准')+'牌局');
 const heading=mode==='endgame'?(allFinished?(en?'All Levels Complete':'全部通关'):(en?'Challenge Complete':'挑战成功')):mode==='daily'?(en?'Daily Complete':'每日挑战完成'):(en?'You Win':'牌局胜利');
 const message=mode==='endgame'?(last?(allFinished?(en?'All 30 levels complete!':'30个残局全部完成！'):(en?'Level 30 complete! Start a new run.':'第30关已完成，可从第1关重玩。')):(en?`Level ${level+2} unlocked`:`第 ${level+2} 关已准备好`)):mode==='daily'?(en?'Your result is saved.':'今日成绩已保存'):(en?'All four suits collected!':'四种花色已全部收齐！');
 const primary=mode==='endgame'?(last?{text:en?'Restart Run':'从第1关重玩',action:'round'}:{text:en?'Next Level':'下一关',action:'next'}):mode==='daily'?{text:en?'Calendar':'返回日历',action:'calendar'}:{text:en?'New Game':'再开一局',action:'new-classic'};
 return {heading,html:`<div class="victory-layout"><section class="victory-summary"><img class="victory-crest" src="assets/christmas/victory-crest.png" alt="${en?'Four suits in a gold laurel wreath':'四种花色与金色花环'}"><h3 class="victory-name">${escape(name)}</h3><div class="victory-divider" aria-hidden="true"><img src="assets/christmas/holly-divider.png" alt=""></div></section><section class="victory-details"><dl class="victory-stats"><div><dt>${en?'Time':'用时'}</dt><dd>${time(seconds)}</dd></div><div><dt>${en?'Moves':'步数'}</dt><dd>${count}</dd></div></dl><p class="victory-next">${escape(message)}</p><button class="gold victory-primary" data-action="${primary.action}">${primary.text}</button><div class="victory-actions"><button class="secondary" data-action="restart">${en?'Play Again':'再玩一次'}</button><button class="secondary" data-action="home">${en?'Home':'返回主页'}</button></div></section></div>`};
}
