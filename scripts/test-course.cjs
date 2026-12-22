const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText,f);
const {buildQuestionBank}=require('../src/data/course/questionBank.ts');
const {buildCourseUnits,buildLearningPath,buildPersonalLearningPath}=require('../src/data/course/units.ts');
const {courseLevels,questionCount,assessmentQuestionCount}=require('../src/lib/course/levels.ts');
const {nextPlacementQuestion,placementLength}=require('../src/lib/course/placement.ts');
const {estimatePlacement,nextReview,isLessonUnlocked,courseStats,shouldStretch}=require('../src/lib/course/progress.ts');
const {nextCourseStep}=require('../src/lib/course/nextStep.ts');
const {gradeCourseAnswer}=require('../src/lib/course/scoring.ts');
const {dueQuestions}=require('../src/lib/course/reviews.ts');
const {gameLevel,xpForLevel,fameForXp}=require('../src/lib/gamification.ts');
const {safeAppDestination,signInPath}=require('../src/lib/authNavigation.ts');
const {getWorkshop,workshopQuestion}=require('../src/data/course/workshops');
const {variedPractice}=require('../src/data/course/variedPractice');
const workshopTitles = new Set(), workshopPrompts = new Set(), writingBriefs = new Set();
for (const level of ['B1','B2','C1','C2']) {
 const units = buildCourseUnits(level,'travel','stored-placement');
 for (const [index,unit] of units.entries()) {
  const workshop = getWorkshop(level,index+1);
  assert.ok(workshop && workshop.model && workshop.criteria.length === 3);
  workshopTitles.add(workshop.title);
  writingBriefs.add(unit.lessons[4].writing_prompt);
  for (const [day,skill] of [[0,'reading'],[3,'listening']]) {
   const featured = workshopQuestion(workshop,level,unit.id,skill);
   workshopPrompts.add(featured.prompt);
   assert.deepEqual(featured,unit.lessons[day].questions[0]);
   assert.ok(featured.options.includes(featured.answer));
   assert.equal(new Set(featured.options).size,3);
   assert.ok(skill === 'reading' ? featured.passage : featured.audio);
  }
 }
}
assert.equal(workshopTitles.size,16); assert.equal(workshopPrompts.size,32); assert.equal(writingBriefs.size,16);
assert.equal(getWorkshop('A1',1),undefined); assert.equal(getWorkshop('B1',5),undefined);
const duplicates=[{prompt:'Kai: Who called?'},{prompt:'Leo: Who called?'},{prompt:'What went wrong?'}];
assert.deepEqual(variedPractice(duplicates),[duplicates[0],duplicates[2],duplicates[1]]);
for (const level of courseLevels) {
 for (const unit of buildCourseUnits(level,'everyday','repeat-check')) {
  for (const lesson of unit.lessons) {
   const prompts=lesson.questions.filter(q=>q.type!=='order').map(q=>`${q.skill}:${q.prompt}`);
   assert.equal(new Set(prompts).size,prompts.length,`${lesson.id} repeats a prompt`);
  }
 }
}
const oldUnit={...buildCourseUnits('B1','travel')[0],lessons:[]};
const oldItem=oldUnit.id+'-r0';
assert.equal(dueQuestions([oldUnit],[{item_id:oldItem,lapses:0,due_at:'2000-01-01'}])[0].id,oldItem);
console.log('Workshop checks passed: 16 authored workshops, 32 comprehension decisions, 16 distinct path writing tasks and historical review recovery.');
const completion=(id,passed=true)=>({lesson_id:id,passed,completed_at:new Date().toISOString(),score:passed?30:10,total:30,xp:passed?100:0,attempts:1});
for(const level of courseLevels){const bank=buildQuestionBank(level);assert.equal(bank.length,400);assert.equal(new Set(bank.map(q=>q.id)).size,400);for(const skill of ['grammar','vocabulary','reading','listening'])assert.equal(bank.filter(q=>q.skill===skill).length,100);for(const q of bank){assert.ok(q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.explanation);assert.ok(!q.prompt.includes('{'));}
 for(const interest of ['everyday','school','travel','stories']){const units=buildCourseUnits(level,interest,'one');const lessons=units.flatMap(u=>u.lessons);assert.equal(units.length,4);assert.equal(lessons.length,28);for(const lesson of lessons){assert.equal(lesson.questions.length,lesson.kind==='writing'?0:lesson.kind==='checkpoint'?assessmentQuestionCount(level):questionCount(level));assert.equal(new Set(lesson.questions.map(q=>q.id)).size,lesson.questions.length);for(const q of lesson.questions)if(q.type==='order')assert.deepEqual([...q.options].sort(),q.answer.split(' ').sort());}assert.ok(isLessonUnlocked(units,[],lessons[0].id));assert.ok(!isLessonUnlocked(units,[],lessons[1].id));assert.ok(isLessonUnlocked(units,[completion(lessons[0].id)],lessons[1].id));assert.notDeepEqual(lessons[0].questions.map(q=>q.id),buildCourseUnits(level,interest,'two')[0].lessons[0].questions.map(q=>q.id));}}
function placement(mode){const answers=[];let question;while((question=nextPlacementQuestion(answers,'one'))){assert.ok(!answers.some(a=>a.question_id===question.id));answers.push({question_id:question.id,skill:question.skill,level:question.level,correct:mode!=='wrong',assisted:mode==='assisted',skipped:false});assert.ok(answers.length<=30);}assert.equal(answers.length,placementLength(answers));return {answers,...estimatePlacement(answers)};}
assert.equal(placement('right').answers.length,15);assert.equal(placement('right').level,'C2');assert.equal(placement('wrong').answers.length,30);assert.equal(placement('wrong').level,'A1');assert.equal(placement('assisted').level,'A1');assert.notEqual(nextPlacementQuestion([],'one').id,nextPlacementQuestion([],'two').id);
const path=buildLearningPath('A1','everyday','one');assert.equal(path.length,24);assert.equal(buildLearningPath('B2','travel').length,12);const completed=path.slice(0,4).flatMap(u=>u.lessons).map(l=>completion(l.id));assert.ok(isLessonUnlocked(path,completed,'A2-everyday-unit1-day1'));assert.ok(!isLessonUnlocked(path,completed.slice(0,-1),'A2-everyday-unit1-day1'));
const personalPlacement={id:'personal-reader',level:'A2',settings:{interest:'stories',daily_minutes:10},skill_levels:{grammar:'A2',vocabulary:'A2',reading:'A1',listening:'B1'},answers:[]};
const personalPath=buildPersonalLearningPath(personalPlacement);
const focusedReading=personalPath[0].lessons[5].questions.filter(q=>q.skill==='reading').length;
const balancedReading=buildCourseUnits('A2','stories','personal-reader')[0].lessons[5].questions.filter(q=>q.skill==='reading').length;
assert.ok(focusedReading>balancedReading,`weakest skill gets more review practice (${focusedReading} versus ${balancedReading})`);
assert.deepEqual(personalPath[0].lessons[5].questions.map(q=>q.id),buildPersonalLearningPath(personalPlacement)[0].lessons[5].questions.map(q=>q.id),'personal path stays stable for progress');
const interestStories=new Set();
for(const interest of ['everyday','school','travel','stories']){
 const unit=buildCourseUnits('A1',interest,'topic-check')[0];
 const intro=unit.lessons[0];
 assert.match(intro.source_url,/^https:\/\/en\.wikipedia\.org\/wiki\//);
 assert.ok(intro.text.includes(intro.questions[0].passage),'source-informed question has its answer in the lesson');
 assert.ok(unit.lessons[4].writing_prompt.includes('You can '),'writing task adapts to the learner setting');
 interestStories.add(intro.questions[0].passage);
 assert.doesNotMatch(unit.lessons.map(l=>`${l.text??''} ${l.writing_prompt??''}`).join(' '),/\b(?:Access\s*2|page\s*\d|pp?\.\s*\d)/i,'course needs no physical textbook');
}
assert.equal(interestStories.size,4,'interest changes the reading and not only the question order');
const learnerTopicOrders=new Set(Array.from({length:12},(_,index)=>buildCourseUnits('A2','stories',`learner-${index}`)
 .map(unit=>unit.lessons[0].questions[0].passage).join('|')));
assert.ok(learnerTopicOrders.size>1,'learners with the same interest receive distinct, stable topic orders');
const mixed=[];for(let i=0;i<12;i++){const q=nextPlacementQuestion(mixed);mixed.push({question_id:q.id,skill:q.skill,level:q.level,correct:i<6,assisted:false,skipped:false});}assert.equal(placementLength(mixed),20);
const profile={id:'one',level:'A1',settings:{interest:'everyday',daily_minutes:10}};assert.equal(nextCourseStep({placement:profile,completions:completed,reviews:[]}).href,'/course/A2-everyday-unit1-day1');assert.equal(nextCourseStep({placement:null,completions:[],reviews:[]}),null);assert.equal(nextCourseStep({placement:profile,completions:path.flatMap(u=>u.lessons).map(l=>completion(l.id)),reviews:[]}),null);
let card;let date=new Date(2026,9,24,12);for(const days of [1,3,7,14,28,28]){card=nextReview(card,'word',true,date);const due=new Date(date);due.setDate(due.getDate()+days);assert.equal(card.due_at,due.toISOString());date=due;}assert.equal(nextReview(card,'word',false,date).stage,0);
assert.equal(courseStats([completion('one')]).streak,1);assert.equal(courseStats([completion('one')]).xp,100);assert.ok(!shouldStretch([]));
for(let level=1;level<=400;level++){assert.equal(gameLevel(xpForLevel(level)),level);if(level>1)assert.equal(gameLevel(xpForLevel(level)-1),level-1);}assert.equal(gameLevel(60000),201);assert.equal(fameForXp(59999),0);assert.equal(fameForXp(60000),1);assert.equal(fameForXp(69999),1);assert.equal(fameForXp(70000),2);assert.equal(fameForXp(80000),3);
for(const invalid of ['https://example.com','//example.com','/\\example.com','/sign-in','javascript:alert(1)'])assert.equal(safeAppDestination(invalid),'/course');assert.equal(signInPath('/shop'),'/sign-in?next=%2Fshop');
const audio=buildQuestionBank('C2').find(q=>q.audio);assert.deepEqual(gradeCourseAnswer(audio,audio.answer,true,true),{correct:true,independent:false,transcript:true});const grammar=buildQuestionBank('C2').find(q=>q.skill==='grammar');assert.equal(gradeCourseAnswer(grammar,grammar.answer,true,true).correct,false);assert.equal(gradeCourseAnswer(grammar,'wrong',false,true).correct,false);assert.equal(dueQuestions(path,[{item_id:grammar.id,lapses:1,due_at:new Date(0).toISOString()}]).length,1);
console.log('Course checks passed: 2,400 questions, six levels, 24 variants, lesson sizes, per-learner variation, adaptive 15/20/30 placement, cross-level gates, next lesson, SRS, XP thresholds and fame.');
