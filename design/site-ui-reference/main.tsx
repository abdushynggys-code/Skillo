import React from 'react';
import { createRoot } from 'react-dom/client';
import { SparkMotif } from '../../src/components/SparkMotif';
import { Icon } from '../../src/components/Icon';
import { sparkCollections } from '../../src/data/sparkCollections';
import { sparkTiers, sparkColor } from '../../src/data/streakSparks';
import '../../src/index.css';
import './print.css';

const pageLinks = ['Home', 'My Path', 'Practice', 'Streak Sparks', 'Profile', 'Settings'];

function Spark({ family, motif, tier, size = 'large' }: { family: string; motif: number; tier: number; size?: 'large' | 'small' }) {
  const color = sparkColor(tier, motif);
  return <span className={`streaker streaker-${family} spark-tier-${tier} ${size === 'large' ? 'streaker-large' : ''}`} style={{ '--symbol': color } as React.CSSProperties}>
    <span className="streaker-visual"><span className="streaker-ring" /><span className="streaker-core"><SparkMotif family={family} motif={motif} /></span></span>
  </span>;
}

function Page({ index, section, title, children, className = '' }: { index: number; section: string; title: string; children: React.ReactNode; className?: string }) {
  return <section className={`pdf-page ${className}`}>
    <header className="pdf-head"><span className="pdf-brand">skillo ✳</span><span>{section}</span><span>{String(index).padStart(2, '0')} / 19</span></header>
    <h1>{title}</h1>
    {children}
    <footer className="pdf-foot"><span>Visual reference · 22 December 2026</span><span>Design review, not approval</span></footer>
  </section>;
}

function Specimen({ title, source, children, className = '' }: { title: string; source: string; children: React.ReactNode; className?: string }) {
  return <article className={`specimen ${className}`}><div className="specimen-label"><strong>{title}</strong><span>{source}</span></div><div className="specimen-body">{children}</div></article>;
}

function Cover() {
  return <Page index={1} section="Visual inventory" title="Skillo UI & Streak Sparks" className="cover">
    <p className="lead">A picture reference for the whole website: current banners, common interface elements, the proposed Home sketch, and every named Streak Spark. Find the tier guide on page 8 and the full collections on pages 9–19.</p>
    <div className="cover-grid">
      <figure><img src="./landing.png" alt="Current Skillo public landing page" /><figcaption>Current public landing page · captured from the development site</figcaption></figure>
      <figure><img src="./home-sketch.png" alt="Revision 5 Home design sketch board" /><figcaption>Home revision 5 · design proposal, not implemented</figcaption></figure>
    </div>
    <div className="cover-summary"><div><strong>11</strong><span>Spark collections</span></div><div><strong>201</strong><span>named Spark designs</span></div><div><strong>19</strong><span>visual reference pages</span></div></div>
    <p className="direction-note"><strong>Preferred direction for the next sketch:</strong> calm learning screens with playful Spark rewards. This is a design preference, not approval of a layout.</p>
    <p className="source-note">Artwork and names come from <code>src/components/sparks/</code>, <code>src/data/streakSparks.ts</code>, and <code>src/data/sparkCollections.ts</code>. UI examples are taken from current components and styles; sample text and counts are illustrative.</p>
  </Page>;
}

function Banners() {
  return <Page index={2} section="Current website · banners" title="Banners and page introductions">
    <div className="two-col">
      <Specimen title="Home entry panel" source="HomePage · current" className="wide">
        <div className="home-entry catalog-home"><span className="eyebrow">START HERE</span><h2>Learn at your own pace.</h2><p>Choose a lesson or practise a skill whenever you are ready.</p><div className="home-entry-actions"><span className="button primary">Open My Path →</span><span className="button secondary">Explore Practice</span></div></div>
      </Specimen>
      <Specimen title="Path introduction" source="Journey banner"><div className="journey-banner"><Icon name="target" size={30} /><div><strong>Your learning path</strong><p>Small lessons, useful progress.</p></div><span className="status-badge blue">A1</span></div></Specimen>
      <Specimen title="Unknown reward" source="LegendBar"><div className="legend-banner catalog-legend"><div className="legend-emblem"><Spark family="unknown" motif={0} tier={11} size="small" /></div><div className="legend-copy"><span className="legend-kicker">ONE WORLDWIDE</span><h2>The Unrepeatable</h2><p>A one-of-one learner · World legend</p></div><span className="legend-badge">UNKNOWN</span></div></Specimen>
      <Specimen title="Developer notice" source="AppShell"><div className="demo-notice"><Icon name="shield" size={15} /><span>Developer sandbox · Sample learning data. Changes last for this visit.</span></div></Specimen>
      <Specimen title="Information callout" source="Forms and reading"><div className="callout"><Icon name="help" size={20} /><p>Useful context appears beside the task when needed.</p></div></Specimen>
      <Specimen title="Status and error" source="AppShell and page states"><div className="catalog-toast"><Icon name="bell" size={18} /> Your progress has been saved.</div><div className="message catalog-error">Could not load this section. <u>Try again</u></div></Specimen>
    </div>
  </Page>;
}

function Navigation() {
  return <Page index={3} section="Current website · navigation" title="Navigation and controls">
    <div className="two-col">
      <Specimen title="Desktop navigation" source="Sidebar + Topbar" className="wide"><div className="catalog-shell"><div className="catalog-sidebar"><b>skillo.</b><small>Your workspace</small>{['Home', 'My Path', 'Practice'].map((item, i) => <div className={i === 0 ? 'active' : ''} key={item}>{item}</div>)}</div><div className="catalog-main"><div className="catalog-topbar"><strong>Home</strong><span><Spark family="seed" motif={0} tier={1} size="small" /> 7 · Profile · ⚙</span></div><div className="catalog-welcome"><h2>Welcome back.</h2><p>Your learning, your choice.</p></div></div></div></Specimen>
      <Specimen title="Mobile navigation" source="Topbar + MobileNavigation"><div className="catalog-phone"><div className="catalog-phone-head"><strong>skillo ✳</strong><span>● 7&nbsp; ☰</span></div><div className="catalog-phone-content">Welcome back.<br /><small>Your learning, your choice.</small></div><div className="catalog-phone-bottom">Home <span>My Path</span> <span>Practice</span></div></div></Specimen>
      <Specimen title="Buttons and icon action" source="Shared button styles"><div className="button-row catalog-buttons"><button type="button">Primary action</button><button type="button" className="secondary">Secondary</button><button type="button" className="icon-button"><Icon name="settings" size={20} /></button><button type="button" disabled>Disabled</button></div></Specimen>
      <Specimen title="Tabs, chips, and badges" source="Shop and learning pages"><div className="catalog-tabs"><span className="selected">Tier 1 · Unlocked</span><span>Tier 2 · 400 XP</span><span>Tier 3 · 1,200 XP</span></div><div className="catalog-badges"><span className="status-badge blue">In progress</span><span className="status-badge">Complete</span><span className="eyebrow">DAILY PRACTICE</span></div></Specimen>
      <Specimen title="Form controls" source="Shared form styles"><div className="form-grid"><label className="field">Learning goal<input value="Everyday English" readOnly /></label><label className="field">Level<select defaultValue="A1"><option>A1</option></select></label></div><label className="catalog-check"><input type="checkbox" defaultChecked /> Show updates in the app</label></Specimen>
      <Specimen title="Progress and wallet" source="Course + shop"><div className="catalog-progress"><div><strong>Lesson progress</strong><span>3 of 6 activities</span></div><div className="catalog-track"><i /></div></div><div className="catalog-wallet"><b>1,250 XP</b><b>420 coins</b><b>7 day streak</b></div></Specimen>
    </div>
  </Page>;
}

function Cards() {
  return <Page index={4} section="Current website · content" title="Cards and learning states">
    <div className="three-col">
      <Specimen title="Course lesson" source="CoursePage"><div className="catalog-card"><span className="eyebrow">YOUR NEXT STEP</span><h2>Present Simple</h2><p>English path · Lesson 3</p><span className="button primary">Continue lesson →</span></div></Specimen>
      <Specimen title="Practice choice" source="PracticeHubPage"><div className="catalog-card"><div className="catalog-icon"><Icon name="book" size={24} /></div><h2>Reading Room</h2><p>Read, notice, understand.</p><span className="button secondary">Open practice</span></div></Specimen>
      <Specimen title="Daily question" source="DailyQuestionCard"><div className="catalog-card"><h2>Question of the day</h2><small>Advanced English</small><p>Which answer best completes the sentence?</p><div className="catalog-answer">◯&nbsp; One possible answer</div><div className="catalog-answer selected">◉&nbsp; The selected answer</div><span className="button primary">Check answer</span></div></Specimen>
      <Specimen title="Spark shop card" source="ShopSparkCard"><div className="shop-item catalog-shop"><div className="shop-tier">Tier 2 <span>Unlocked</span></div><Spark family="fire" motif={0} tier={2} /><h2>First flame</h2><p>Player level 2 · Streak Spark</p><span className="button primary">Buy · 40 coins</span></div></Specimen>
      <Specimen title="Result and reward" source="CourseLessonResult"><div className="catalog-card catalog-result"><div className="catalog-icon"><Icon name="check" size={26} /></div><h2>Lesson complete</h2><p>Keep your progress going.</p><b>+100 XP</b></div></Specimen>
      <Specimen title="Empty state" source="Page states"><div className="catalog-card catalog-empty"><Icon name="book" size={32} /><h2>Nothing here yet</h2><p>New content will appear when it is ready.</p><span className="button secondary">Go back</span></div></Specimen>
    </div>
    <p className="catalog-note">These are visual specimens of existing component families. The sample content is not live account data.</p>
  </Page>;
}

function LearningAreas() {
  return <Page index={5} section="Current website · learning areas" title="Learning and study tools">
    <div className="three-col">
      <Specimen title="Practice hub" source="PracticeHubPage"><div className="catalog-card"><span className="catalog-icon"><Icon name="headphones" size={22} /></span><h2>Speaking practice</h2><p>Have a conversation and try your answer again.</p><span className="catalog-arrow">Open activity →</span></div></Specimen>
      <Specimen title="Reading preview" source="ReadingPage"><div className="catalog-card"><div className="catalog-reading-cover"><Icon name="book" size={26} /><small>REAL-WORLD STORIES</small></div><span className="eyebrow">A1</span><h2>A new day at work</h2><p>8–12 minutes · 4 questions</p><span className="button primary">Start reading →</span></div></Specimen>
      <Specimen title="Writing editor" source="WritingPage"><div className="catalog-card"><h2>Writing Workshop</h2><p>Put an idea into words.</p><div className="catalog-writing">Write your first draft here…</div><span className="button primary">Get feedback</span></div></Specimen>
      <Specimen title="Speaking scene" source="SpeakingPage"><div className="catalog-card"><span className="eyebrow">A1 · CONVERSATION</span><h2>At the café</h2><p>Order a drink and ask one follow-up question.</p><span className="button secondary">Choose scene</span></div></Specimen>
      <Specimen title="Material module" source="MaterialsPage"><div className="catalog-card"><span className="eyebrow">MODULE 1</span><h2>Everyday English</h2><p>Reading, patterns, listening and writing with real-life situations.</p><span className="catalog-arrow">Start lesson →</span></div></Specimen>
      <Specimen title="Scan study guide" source="StudentScanPage"><div className="catalog-card"><span className="catalog-icon"><Icon name="camera" size={22} /></span><h2>Scan my notes</h2><p>Turn your own pages into practice.</p><div className="catalog-upload">＋ Add a photo of your notes</div></div></Specimen>
    </div>
    <p className="catalog-note">Specimens use current page titles and component patterns with illustrative lesson data.</p>
  </Page>;
}

function AccountAreas() {
  return <Page index={6} section="Current website · progress and account" title="Progress, social, and settings">
    <div className="three-col">
      <Specimen title="Progress summary" source="ProgressPage"><div className="catalog-card"><span className="eyebrow">YOUR PROGRESS</span><h2>Look how far you’re coming.</h2><p>Every small win belongs here.</p><div className="catalog-wallet"><b>Level 3</b><b>1,250 XP</b><b>420 coins</b></div></div></Specimen>
      <Specimen title="Course progress" source="CourseProgressPanel"><div className="catalog-card"><h2>My Path</h2><p>Continue your learning path.</p><div className="catalog-progress"><div><strong>Unit progress</strong><span>3 of 6 lessons</span></div><div className="catalog-track"><i /></div></div><span className="button secondary">View path</span></div></Specimen>
      <Specimen title="Social connection" source="SocialPage"><div className="catalog-card"><span className="catalog-icon"><Icon name="user" size={22} /></span><h2>Social</h2><p>Find friends and try the daily question in your signed-in workspace.</p><span className="button secondary">Find friends</span></div></Specimen>
      <Specimen title="Settings panel" source="SettingsPage"><div className="catalog-card"><span className="catalog-icon"><Icon name="settings" size={22} /></span><h2>Learning</h2><p>Your language, pace, and level.</p><div className="catalog-settings-row">Retake level check <span>→</span></div><div className="catalog-settings-row">Daily goal <span>10 minutes</span></div></div></Specimen>
      <Specimen title="Appearance choice" source="AppearancePicker"><div className="catalog-card"><h2>Appearance</h2><p>Choose a comfortable look.</p><div className="catalog-swatches"><span className="selected" /><span /><span /><span /></div><span className="catalog-arrow">Display preferences</span></div></Specimen>
      <Specimen title="Notification" source="AppShell"><div className="catalog-card"><span className="catalog-icon"><Icon name="bell" size={22} /></span><h2>Recent updates</h2><p>Control alerts and touch feedback on this device.</p><div className="catalog-toast"><Icon name="bell" size={16} /> A new update is available.</div></div></Specimen>
    </div>
    <p className="catalog-note">Account numbers and messages are placeholders. Actual content depends on sign-in and student data.</p>
  </Page>;
}

function Sketch() {
  return <Page index={7} section="Proposal · Home revision 5" title="Home sketch under discussion">
    <div className="sketch-layout"><img src="./home-sketch-art.png" alt="Desktop and mobile Home sketch revision 5" /><aside><span className="eyebrow">DESIGN ONLY</span><h2>Current discussion</h2><p>The lesson progress bar is removed on desktop and mobile, so the cards are shorter. Streak XP remains.</p><p>Mobile places Daily Question before Daily Thought. Revision 5 explores calmer learning cards and playful Spark accents. The Spark preview has gentle motion, which cannot be shown in a static PDF.</p><p><strong>Approval:</strong> None of this proposed layout has been approved for implementation.</p></aside></div>
    <div className="sketch-key"><span>Desktop wireframe</span><span>Mobile wireframe</span><span>Editable in the separate Home sketch board</span></div>
  </Page>;
}

const tierThemes = ['Seeds and growth', 'Flames and comfort', 'Ocean and shore', 'Travel and discovery', 'Games and wins', 'Tools and making', 'Music and art', 'Fantasy and myth', 'Stars and space', 'Cosmic mysteries', 'One of one'];
function TierIndex() {
  return <Page index={8} section="Streak Sparks · tier guide" title="Find every Spark collection">
    <p className="tier-guide-intro">All 11 tiers already exist in Skillo. Each preview below leads to a full page of named designs; no extra tiers have been invented.</p>
    <div className="tier-guide">
      {sparkTiers.map((tier, index) => <div className="tier-guide-card" key={tier.id}>
        <Spark family={tier.id} motif={0} tier={index + 1} />
        <div><small>Tier {index + 1} · page {index + 9}</small><strong>{sparkCollections[index].title}</strong><span>{tierThemes[index]}</span><b>{sparkCollections[index].names.length} Spark{sparkCollections[index].names.length === 1 ? '' : 's'}</b></div>
      </div>)}
    </div>
  </Page>;
}

function SparkCollection({ index }: { index: number }) {
  const tier = sparkTiers[index];
  const collection = sparkCollections[index];
  return <Page index={index + 9} section={`Streak Sparks · collection ${index + 1} of 11`} title={`${collection.title} · Tier ${index + 1}`} className="spark-page">
    <div className="spark-intro"><p>Real Skillo vector artwork, with each design’s current catalog name.</p><div><span>Unlocks at <b>{tier.xp.toLocaleString()} XP</b></span><span>{collection.names.length} design{collection.names.length === 1 ? '' : 's'}</span></div></div>
    <div className={`spark-grid ${index === 10 ? 'single' : ''}`}>
      {collection.names.map((name, motif) => <div className="spark-card" key={name}>
        <Spark family={tier.id} motif={motif} tier={index + 1} />
        <div className="spark-card-name"><small>{String(motif + 1).padStart(2, '0')}</small><strong>{name}</strong></div>
      </div>)}
    </div>
    {index === 10 && <div className="unknown-note"><b>Unknown · The Unrepeatable</b><p>The app describes this as a one-of-one worldwide claim. This page shows the existing artwork; it does not imply availability or ownership.</p></div>}
  </Page>;
}

function App() {
  return <><Cover /><Banners /><Navigation /><Cards /><LearningAreas /><AccountAreas /><Sketch /><TierIndex />{sparkCollections.map((_, index) => <SparkCollection index={index} key={index} />)}</>;
}

createRoot(document.getElementById('root')!).render(<App />);
