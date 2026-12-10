import { EducationModule } from '../types';

export const EDUCATION_MODULES: EducationModule[] = [
  {
    id: "EDU-001",
    title: "Your ADHD Brain, Explained",
    description: "How dopamine regulation works differently in your brain.",
    isFree: true,
    takeawayAction: "Set one reminder using the app",
    content: [
      { id: "EDU-001-1", text: "Dopamine is the brain chemical that drives motivation, attention, and the feeling of reward. It\u2019s what makes you want to start something and keep going. In ADHD brains, dopamine works differently \u2014 there\u2019s less of it available in the parts of your brain that handle planning and follow-through.", type: "info" },
      { id: "EDU-001-2", text: "Your brain has what researchers call an interest-based nervous system. You don\u2019t lack attention \u2014 you lack the ability to direct it on demand. When something is novel, urgent, or genuinely fascinating, your brain lights up. When it\u2019s not, it goes quiet. This isn\u2019t a choice. It\u2019s chemistry.", type: "info" },
      { id: "EDU-001-3", text: "This is why you can game for 6 hours straight but can\u2019t start the dishes. The game delivers constant novelty and instant feedback \u2014 a dopamine stream your brain craves. The dishes offer none of that. It\u2019s not laziness. It\u2019s a brain that needs a stronger signal to get moving.", type: "info" },
      { id: "EDU-001-4", text: "Working memory \u2014 the ability to hold information in your mind while using it \u2014 is also affected. You walk into a room and forget why. You start a sentence and lose the thought. This isn\u2019t carelessness. Your mental notepad is smaller, and it erases faster.", type: "info" },
      { id: "EDU-001-5", text: "Take a moment: think of a time you were told you weren\u2019t trying hard enough at something that felt genuinely impossible to start. How does it feel to know that was your brain chemistry, not your character?", type: "reflection" },
      { id: "EDU-001-6", text: "The fix isn\u2019t willpower. It\u2019s external support \u2014 reminders, routines, timers, and tools that do the remembering and prompting your brain struggles with. Set one reminder right now and let the app carry it.", type: "action" },
    ],
  },
  {
    id: "EDU-002",
    title: "Why You\u2019re Not Lazy",
    description: "The neuroscience of procrastination in ADHD.",
    isFree: true,
    takeawayAction: "Try the 5-minute lie on one task",
    content: [
      { id: "EDU-002-1", text: "Task initiation \u2014 the act of starting \u2014 is a specific executive function skill. In ADHD, it\u2019s one of the most impaired. The gap between wanting to do something and being able to start isn\u2019t about motivation. It\u2019s about a bridge in your brain that doesn\u2019t fire on demand.", type: "info" },
      { id: "EDU-002-2", text: "In a typical brain, dopamine fires in anticipation of a reward \u2014 before you even start. That signal says this will feel good, get going. In ADHD, that anticipation signal is weak or absent. Your brain can see the reward but can\u2019t generate the push to walk toward it.", type: "info" },
      { id: "EDU-002-3", text: "This is why deadlines work. As a deadline approaches, urgency creates an artificial dopamine surge \u2014 suddenly the task becomes possible. You\u2019re not lazy until the last minute. Your brain literally needs that urgency signal to unlock action.", type: "info" },
      { id: "EDU-002-4", text: "Think about the last task you procrastinated on. You probably thought about it constantly \u2014 it caused more stress to avoid it than it would have taken to do it. That\u2019s not laziness. That\u2019s someone whose brain won\u2019t release the chemical needed to start.", type: "reflection" },
      { id: "EDU-002-5", text: "The 5-minute lie works because it tricks your brain. Tell yourself you\u2019ll only do 5 minutes. That feels small enough to start. Once you\u2019re moving, dopamine often kicks in and you keep going. Try it right now.", type: "action" },
    ],
  },
  {
    id: "EDU-003",
    title: "Time Blindness 101",
    description: "Why time vanishes and how to make it visible.",
    isFree: true,
    takeawayAction: "Estimate a task, then time it",
    content: [
      { id: "EDU-003-1", text: "Dr. Russell Barkley calls ADHD a disorder of time management at its core. He uses the term time blindness. Your internal clock runs differently. Time is either now or not now. There\u2019s very little in between.", type: "info" },
      { id: "EDU-003-2", text: "This is why you look at the clock, think you have 10 more minutes, blink, and suddenly 30 minutes have passed. The further away something is in time, the more invisible it becomes. This is temporal myopia \u2014 nearsightedness for time.", type: "info" },
      { id: "EDU-003-3", text: "Alarms help, but during hyperfocus, your brain dismisses notifications without conscious awareness. The alarm fires, you swipe it away, and you don\u2019t even remember it happened.", type: "info" },
      { id: "EDU-003-4", text: "Backward-chaining works with time blindness. Instead of leave at 2pm, calculate backwards: appointment at 2:30, travel is 20 minutes, getting ready takes 15 minutes, so start at 1:55. Breaking time into concrete steps makes it real.", type: "info" },
      { id: "EDU-003-5", text: "Pick a task you do regularly. Before you start, write down how long you think it will take. Then time it. The gap between estimate and reality is your time blindness in numbers \u2014 and seeing it is the first step to calibrating.", type: "action" },
    ],
  },
  {
    id: "EDU-004",
    title: "The Medication Window",
    description: "Understanding when your meds work and when they fade.",
    isFree: true,
    takeawayAction: "Log your medication time today",
    content: [
      { id: "EDU-004-1", text: "Stimulant medications work by increasing dopamine and norepinephrine in your brain. They don\u2019t add something foreign \u2014 they help your brain use more of what it already makes. When they\u2019re working, the executive function gap narrows.", type: "info" },
      { id: "EDU-004-2", text: "Every stimulant has a cycle: onset, peak, and wear-off. For Vyvanse, roughly 90 minutes to onset, peak around 3-4 hours, and 10-13 hours total. For immediate-release Ritalin, 20 minutes to onset but only 3-4 hours total. Knowing your window changes how you plan your day.", type: "info" },
      { id: "EDU-004-3", text: "The afternoon crash isn\u2019t in your head. As medication wears off, dopamine drops back to baseline. Focus, emotional regulation, and task initiation all get harder. If your hardest moments are at 3pm, that\u2019s probably when your medication window closes.", type: "info" },
      { id: "EDU-004-4", text: "Medication doesn\u2019t fix ADHD \u2014 it creates a window where skills and strategies actually work. Think of it like glasses for your executive function: they sharpen things while wearing them, but you still need to know where to look.", type: "info" },
      { id: "EDU-004-5", text: "Consistency matters. Taking medication at the same time each day helps your brain anticipate the window. Log the time you take your meds today.", type: "action" },
    ],
  },
  {
    id: "EDU-005",
    title: "Emotional Flooding",
    description: "Why small things can feel devastating \u2014 and what helps.",
    isFree: true,
    takeawayAction: "Label one emotion today",
    content: [
      { id: "EDU-005-1", text: "Your amygdala \u2014 the brain\u2019s threat detector \u2014 fires fast. Your prefrontal cortex \u2014 the part that says wait, is this really that bad? \u2014 fires slower. In ADHD, this gap is wider. Emotional reactions hit before your brain\u2019s regulator can catch up.", type: "info" },
      { id: "EDU-005-2", text: "Up to 70% of adults with ADHD experience emotional dysregulation. It\u2019s not that you feel things more \u2014 it\u2019s that the intensity arrives faster and stays longer.", type: "info" },
      { id: "EDU-005-3", text: "Rejection Sensitive Dysphoria (RSD) is intense, overwhelming pain triggered by perceived rejection or criticism. Someone cancels plans, a colleague\u2019s email feels curt \u2014 and suddenly you\u2019re spiralling. The feeling is real. The story your brain tells about it may not be.", type: "info" },
      { id: "EDU-005-4", text: "Naming an emotion calms the amygdala. It\u2019s called affect labeling. When you say I feel rejected instead of drowning in the feeling, you activate your prefrontal cortex \u2014 the regulator.", type: "info" },
      { id: "EDU-005-5", text: "Check in with yourself right now. What are you actually feeling? Not fine \u2014 that\u2019s not a feeling. Try: calm, anxious, frustrated, sad, restless, overwhelmed. Name it. You just did something therapeutic.", type: "action" },
    ],
  },
  {
    id: "EDU-006",
    title: "The Hyperfocus Trap",
    description: "Your superpower that needs a seatbelt.",
    isFree: true,
    takeawayAction: "Set one hyperfocus checkpoint",
    content: [
      { id: "EDU-006-1", text: "Hyperfocus isn\u2019t a superpower or a defect. It\u2019s a feature of interest-based attention. When something captures your ADHD brain, your dopamine system locks on and everything else disappears. Hours pass. Meals are skipped.", type: "info" },
      { id: "EDU-006-2", text: "The problem isn\u2019t the focus \u2014 it\u2019s the inability to exit. Your brain is getting the dopamine it\u2019s been starving for, and letting go feels physically uncomfortable.", type: "info" },
      { id: "EDU-006-3", text: "The checkpoint strategy: set a timer for 45 or 60 minutes. When it goes off, the only question is: Is this still what I should be doing? If yes, reset and keep going. If no, it\u2019s your exit ramp.", type: "info" },
      { id: "EDU-006-4", text: "You can use hyperfocus intentionally. Schedule it during your peak medication window and pair it with the work that matters most. Ride the wave on purpose.", type: "info" },
      { id: "EDU-006-5", text: "Think of one thing you tend to hyperfocus on that isn\u2019t productive. Now think of one thing you wish you could hyperfocus on. What would it take to make the second one as engaging as the first?", type: "reflection" },
      { id: "EDU-006-6", text: "Set a checkpoint right now. Next time you start something absorbing, set a 60-minute timer. When it goes off, ask: Still the right thing? That one question is your seatbelt.", type: "action" },
    ],
  },
  {
    id: "EDU-106",
    title: "Women and ADHD",
    description: "Why it takes longer to find out, and what happens when you do.",
    isFree: true,
    takeawayAction: "Track how your symptoms change this week",
    content: [
      { id: "EDU-106-1", text: "Women are diagnosed with ADHD an average of 5 to 15 years later than men. This isn\u2019t because women have less ADHD \u2014 it\u2019s because the diagnostic criteria were built around hyperactive boys, and women\u2019s symptoms often look different.", type: "info" },
      { id: "EDU-106-2", text: "While men tend to externalize \u2014 fidgeting, disrupting, acting out \u2014 women tend to internalize. The symptoms show up as anxiety, perfectionism, people-pleasing, and exhausting mental effort to appear normal.", type: "info" },
      { id: "EDU-106-3", text: "Estrogen and dopamine are directly linked. When estrogen drops \u2014 at ovulation, the week before your period, and during perimenopause \u2014 dopamine drops too. Your ADHD symptoms get worse at predictable times each month.", type: "info" },
      { id: "EDU-106-4", text: "Of more than 4,000 women surveyed, 70% said ADHD had a life-altering impact in their 40s and 50s. Many women only discover ADHD when perimenopause strips away the estrogen that was partially compensating.", type: "info" },
      { id: "EDU-106-5", text: "The cost of masking is real. Years of compensating leads to burnout, anxiety, and depression that can be misdiagnosed as the primary problem.", type: "info" },
      { id: "EDU-106-6", text: "This week, pay attention to how your symptoms shift. Track your focus, energy, and emotional state each day. If you notice a pattern tied to your cycle, that\u2019s valuable data.", type: "action" },
    ],
  },
  {
    id: "EDU-107",
    title: "The Late-Diagnosed Guide",
    description: "Processing a diagnosis that reframes everything.",
    isFree: true,
    takeawayAction: "Write one thing you now understand about your past",
    content: [
      { id: "EDU-107-1", text: "If you were diagnosed as an adult, you\u2019re processing something enormous: a reframe of your entire life story. Every time you were called lazy or careless \u2014 that wasn\u2019t a character flaw. It was an undiagnosed neurological condition.", type: "info" },
      { id: "EDU-107-2", text: "Grief is a normal response to late diagnosis. Grief for the years you spent blaming yourself. Grief for the relationships that might have gone differently. This grief is valid and deserves space.", type: "info" },
      { id: "EDU-107-3", text: "You are not broken. You were unsupported. Every abandoned planner, every forgotten deadline \u2014 those weren\u2019t moral failures. They were a brain running without its tools.", type: "info" },
      { id: "EDU-107-4", text: "Think of one specific failure from your past. A job you lost. A relationship that suffered. Now look at it through the lens of ADHD. What do you see differently?", type: "reflection" },
      { id: "EDU-107-5", text: "Your identity is bigger than your diagnosis. ADHD explains patterns \u2014 it doesn\u2019t define you. The creativity, the empathy, the ability to think in ways others can\u2019t \u2014 those are yours too.", type: "info" },
      { id: "EDU-107-6", text: "Write down one thing you now understand about your past that you didn\u2019t before your diagnosis. Keep it somewhere you can find it. On hard days, it\u2019s a reminder: you\u2019re not starting over. You\u2019re starting with the full picture for the first time.", type: "action" },
    ],
  },

  // ============================================================
  // PREMIUM MODULES — "Go Deeper"
  // All content based on verified medical research sources.
  // ============================================================

  {
    id: "EDU-P01",
    title: "ADHD & Sleep — Your Brain’s Night Shift",
    description: "Why your brain fights bedtime — and what the science says actually helps.",
    isFree: false,
    takeawayAction: "Set a consistent wind-down alarm for tonight",
    content: [
      { id: "EDU-P01-1", text: "You’re not a night owl by choice. Research shows that up to 78% of people with ADHD have delayed sleep-wake timing. Your brain’s internal clock literally runs later than average. The hormone melatonin, which signals your body that it’s time to sleep, starts rising about 90 minutes later in adults with ADHD compared to those without. In children, the delay is about 45 minutes. This is a measurable biological difference — not a discipline problem.", type: "info" },
      { id: "EDU-P01-2", text: "This delayed melatonin cycle is called Delayed Sleep-Wake Phase Disorder, and it’s remarkably common in ADHD. Your body genuinely isn’t ready to sleep at 10pm. But the world still expects you at 7am. The result: chronic sleep debt that makes every ADHD symptom worse — attention, emotional regulation, working memory, impulse control. It’s a vicious cycle: ADHD disrupts sleep, and poor sleep worsens ADHD.", type: "info" },
      { id: "EDU-P01-3", text: "Up to 80% of adults with ADHD report sleep disturbances. And it’s not just falling asleep — it’s the hyperfocus spiral at midnight, the racing thoughts when the world goes quiet, the revenge bedtime procrastination (finally having unstructured time and refusing to let it go). Your brain is understimulated during the day and then fights to get its fill at night.", type: "info" },
      { id: "EDU-P01-4", text: "Stimulant medications interact with your circadian system in complex ways. They can suppress daytime melatonin and shift your rhythm earlier — which can actually help sleep timing. But taken too late, they delay sleep onset. If you’re crashing hard when meds wear off and then wide awake at midnight, the timing of your dose matters as much as the dose itself. Talk to your prescriber about this.", type: "info" },
      { id: "EDU-P01-5", text: "What actually works (evidence-based, not generic advice): Low-dose melatonin (0.5mg, not the 10mg pills at the pharmacy) taken 3–4 hours before desired bedtime advanced circadian rhythm by roughly 1.5 hours and reduced ADHD symptoms by 14% in research. Bright light exposure in the morning helps reset your clock. A consistent wind-down routine signals your delayed brain that sleep is coming — same steps, same order, every night.", type: "info" },
      { id: "EDU-P01-6", text: "Talk to your doctor if: you consistently can’t fall asleep before 2am despite good sleep habits, you’re exhausted but wired at night, your sleep problems started or worsened with medication changes, or you snore loudly (sleep apnoea is more common with ADHD). Sleep is not optional for brain function — and fixing it can be one of the highest-impact changes you make.", type: "action" },
    ],
  },

  {
    id: "EDU-P02",
    title: "ADHD & Relationships — It’s Not Just You",
    description: "Why connections are harder and what actually helps.",
    isFree: false,
    takeawayAction: "Have one honest conversation about your ADHD this week",
    content: [
      { id: "EDU-P02-1", text: "Relationships require exactly the skills ADHD impairs: remembering details about someone’s day, managing your emotional reactions, following through on promises, switching your attention from your phone to their face. It’s not that you don’t care. It’s that caring and executing are handled by different parts of your brain — and the execution part is underpowered.", type: "info" },
      { id: "EDU-P02-2", text: "Research published in 2025 confirmed that executive function deficits — specifically working memory and task shifting — mediate the link between ADHD symptoms and emotional dysregulation. In plain English: the same brain differences that make you forget your keys also make it harder to pause before reacting in an argument. You’re not choosing to overreact. Your brake pedal is slower.", type: "info" },
      { id: "EDU-P02-3", text: "Rejection Sensitive Dysphoria (RSD) isn’t a clinical diagnosis, but it describes something painfully real for many people with ADHD. A friend’s cancelled plan feels like abandonment. A partner’s mild critique lands like a bomb. The pain is genuine and intense — but the interpretation often isn’t accurate. The key phrase: This feeling is real. The story my brain is telling me about it may not be.", type: "info" },
      { id: "EDU-P02-4", text: "Communication scripts that work: Instead of “You never listen to me,” try “I need you to know that when I feel unheard, my brain amplifies it. Can we find a signal for when I need your full attention?” Externalise the ADHD: make it the third thing in the room, not a character flaw. “That’s my ADHD interrupting, not me dismissing you.”", type: "info" },
      { id: "EDU-P02-5", text: "What to tell a partner: ADHD means I forget things I care about, not things I don’t. I might need reminders, and that’s not nagging — it’s support. My emotional reactions can be intense and fast — giving me 10 minutes to cool down isn’t avoidance, it’s how I process. I’m not being careless. I’m fighting a brain that makes carefulness expensive.", type: "info" },
      { id: "EDU-P02-6", text: "Building your support system isn’t weakness — it’s strategy. One honest friend who knows about your ADHD. One professional who understands it (therapist, coach, or support group). One partner conversation where you explain what you need — not what’s wrong with you. Start with one conversation this week.", type: "action" },
    ],
  },

  {
    id: "EDU-P03",
    title: "ADHD & Hormones — The Cycle Connection",
    description: "How estrogen, dopamine, and your menstrual cycle interact.",
    isFree: false,
    takeawayAction: "Start tracking symptoms alongside your cycle this month",
    content: [
      { id: "EDU-P03-1", text: "Estrogen and dopamine are directly connected. Estrogen boosts dopamine receptor sensitivity and increases dopamine availability in your brain. For people with ADHD who already have lower dopamine activity, estrogen acts as a natural performance enhancer. When estrogen rises (first half of your cycle), focus and mood often improve. When it drops, ADHD symptoms worsen. This is biology, not imagination.", type: "info" },
      { id: "EDU-P03-2", text: "The hardest time is the late luteal phase — roughly the last two weeks before your period, when estrogen falls while progesterone rises. Research from the University of Kentucky found this is when ADHD symptoms measurably worsen. Many women describe it as losing access to their coping strategies. One researcher called the combination of low dopamine and low estrogen a “double whammy” for cognitive symptoms.", type: "info" },
      { id: "EDU-P03-3", text: "Many women report that their stimulant medication feels less effective during the premenstrual phase. This isn’t imagined — a 2025 review in European Psychiatry confirmed cyclical variations in symptom intensity and reduced psychostimulant efficacy during the late luteal phase. Some doctors adjust medication timing or dosage across the cycle. This is worth discussing with your prescriber.", type: "info" },
      { id: "EDU-P03-4", text: "It’s not just monthly cycles. Every major hormonal transition affects ADHD: Puberty (estrogen rises, symptoms may temporarily improve or dramatically change). Pregnancy (high estrogen can improve focus for some, but executive demands skyrocket). Perimenopause (estrogen drops permanently — 70% of women surveyed said ADHD had a life-altering impact in their 40s and 50s). Many women are only diagnosed when perimenopause strips away the estrogen that was partially compensating.", type: "info" },
      { id: "EDU-P03-5", text: "Start tracking your pattern. For one month, rate your focus, emotional control, and energy each day alongside your cycle. Use this app’s check-in to log how you feel. After one cycle, look for the dip. Knowing when your worst days are coming lets you plan for them: lighter schedule, more support, extra self-compassion. Data turns a mystery into a pattern you can work with.", type: "action" },
    ],
  },

  {
    id: "EDU-P04",
    title: "ADHD & Work — Thriving, Not Just Surviving",
    description: "Research-backed strategies for the workplace.",
    isFree: false,
    takeawayAction: "Identify one accommodation you could request this week",
    content: [
      { id: "EDU-P04-1", text: "In a study of 106 employees with ADHD across 21 industries, 79.3% reported that ADHD negatively affected their work performance. But here’s the important part: 58.5% were using workplace adjustments to manage it, and those adjustments worked. The most effective: remote or hybrid work, flexible hours, and noise control. The least effective: rigid schedules and open-plan offices.", type: "info" },
      { id: "EDU-P04-2", text: "ADHD and burnout are directly connected. Research shows that executive function deficits — specifically in time self-management and organisation — mediate the relationship between ADHD symptoms and job burnout. You’re not burning out because you’re weak. You’re burning out because you’re spending enormous cognitive energy on things that cost your colleagues nothing. Remembering meetings. Following email chains. Sitting still.", type: "info" },
      { id: "EDU-P04-3", text: "Accommodations that actually help (backed by research): Written instructions instead of verbal ones (your working memory will thank you). Noise-cancelling headphones or a quiet workspace. Flexible start times aligned with your peak medication window. Breaking large projects into smaller milestones with separate deadlines. Permission to work in bursts rather than sustained blocks.", type: "info" },
      { id: "EDU-P04-4", text: "You can request accommodations without full disclosure. Try: “I work best with written briefs rather than verbal instructions — it helps me deliver better work.” Or: “I’m most productive from 10am–2pm, could I shift my focus blocks?” Frame it as performance optimisation, not disability disclosure. You get to choose how much to share.", type: "info" },
      { id: "EDU-P04-5", text: "Hyperfocus at work is a double-edged sword. It makes you brilliant at deep work but terrible at switching contexts and responding to emails. Strategy: schedule your hyperfocus windows. Block 2–3 hours for deep work during your medication peak. Set a checkpoint timer. Before diving in, write down the ONE thing you’re working on. If you surface working on something else, that note pulls you back.", type: "info" },
      { id: "EDU-P04-6", text: "Build your work system: One place for all tasks (not scattered across sticky notes, apps, and email). One daily check-in with yourself (3 priorities, written down, visible). One accountability partner who you check in with — body doubling and regular check-ins provide the external structure your executive function needs. Identify one adjustment you could make or request this week.", type: "action" },
    ],
  },

  {
    id: "EDU-P05",
    title: "ADHD & Exercise — Your Brain on Movement",
    description: "The science of why movement helps — and how to actually start.",
    isFree: false,
    takeawayAction: "Move your body for 10 minutes today",
    content: [
      { id: "EDU-P05-1", text: "Exercise increases dopamine and norepinephrine in your brain — the exact same neurotransmitters that ADHD medications target. A single session of physical activity can measurably improve attention, cognitive control, and executive functioning. Regular exercise boosts brain-derived neurotrophic factor (BDNF), which supports neuroplasticity — your brain’s ability to build new connections. Movement is medicine your body makes itself.", type: "info" },
      { id: "EDU-P05-2", text: "Multiple research reviews in 2024–2025 confirm that structured physical activity is a “feasible and effective adjunct” to conventional ADHD treatment. The types with the strongest evidence: aerobic exercise (running, swimming, cycling) and martial arts. Both provide the combination of physical intensity, sustained attention, and body awareness that ADHD brains benefit from most. Team sports add social accountability too.", type: "info" },
      { id: "EDU-P05-3", text: "Here’s the cruel paradox: exercise requires exactly the executive function skills that ADHD impairs. Planning, initiating, sustaining effort, delaying gratification (the reward comes after, not during). Your brain knows exercise helps but can’t generate the dopamine to start. Waiting for motivation is a trap — the motivation comes after the first 5 minutes of movement, not before.", type: "info" },
      { id: "EDU-P05-4", text: "ADHD-friendly exercise strategies: Lower the bar radically — 10 minutes counts. Novelty matters — switch activities before boredom kills consistency. Pair exercise with dopamine (music, podcasts, a friend). Remove friction — sleep in workout clothes. Use movement as a transition between tasks, not a separate task. And never punish yourself with exercise. It’s a gift to your brain, not a debt to pay.", type: "info" },
      { id: "EDU-P05-5", text: "Important: exercise is a powerful complement to treatment, but it is not a replacement for medication when medication is needed. Think of it as another tool in your kit. Move your body for 10 minutes today — a walk, some stretches, dancing in your kitchen. Notice how your focus shifts afterward. That’s your brain on dopamine.", type: "action" },
    ],
  },

  {
    id: "EDU-P06",
    title: "ADHD & Nutrition — Feeding Your Brain",
    description: "What the evidence says about food and focus.",
    isFree: false,
    takeawayAction: "Add one brain-supporting food to your next meal",
    content: [
      { id: "EDU-P06-1", text: "Your brain is 2% of your body weight but uses 20% of your energy. It needs specific nutrients to build neurotransmitters, maintain cell membranes, and support the neural pathways that ADHD already strains. Research published in Frontiers in Nutrition (2025) found that both children and adults with ADHD presented with insufficiencies in key brain-essential nutrients, particularly omega-3 fatty acids, zinc, iron, and vitamin D.", type: "info" },
      { id: "EDU-P06-2", text: "Let’s be honest about omega-3s: the evidence is modest, not miraculous. Supplementing with EPA and DHA (the active forms in fish oil) shows small improvements in attention in some studies, but it’s not a substitute for medication. The best evidence is for people who are deficient — and many people with ADHD are. If you eat fatty fish twice a week, you’re probably getting enough. If not, a supplement with at least 500mg EPA may help at the margins.", type: "info" },
      { id: "EDU-P06-3", text: "The gut-brain axis is real and bidirectional — your gut bacteria communicate with your brain through the vagus nerve, immune signals, and neurotransmitter precursors. Research shows that people with ADHD often have different gut microbiome compositions. A diet rich in fibre, fermented foods, and diverse plants feeds beneficial gut bacteria. This isn’t alternative medicine — it’s emerging neuroscience.", type: "info" },
      { id: "EDU-P06-4", text: "Protein matters for dopamine. The amino acid tyrosine is a building block for dopamine, and it comes from protein-rich foods: eggs, meat, fish, legumes, nuts, seeds. Eating protein at breakfast gives your brain raw material for dopamine production during the day. This is especially important if you take stimulant medication, which increases dopamine turnover.", type: "info" },
      { id: "EDU-P06-5", text: "Several micronutrients are commonly low in people with ADHD: Zinc (involved in dopamine regulation), Iron (needed for dopamine synthesis), Magnesium (supports sleep and calm), and Vitamin D (linked to brain development and mood). Before supplementing, get tested — more isn’t always better. A Mediterranean-style diet pattern (rich in fish, vegetables, whole grains, olive oil) is consistently associated with better ADHD outcomes in research.", type: "info" },
      { id: "EDU-P06-6", text: "This is not about restrictive dieting or food guilt — that’s the last thing an ADHD brain needs. Elimination diets have scarce evidence and risk nutritional deficiencies. Instead: add one brain-supporting food to your next meal. Some protein at breakfast. A handful of nuts. An extra serving of vegetables. Small additions, not dramatic restrictions. Feed your brain, don’t punish it.", type: "action" },
    ],
  },

  {
    id: "EDU-P07",
    title: "Understanding Your Medication — Beyond the Basics",
    description: "How stimulants actually work, side effects decoded, and non-stimulant options.",
    isFree: false,
    takeawayAction: "Note one pattern about your medication this week",
    content: [
      { id: "EDU-P07-1", text: "Stimulant medications work through two different mechanisms. Methylphenidate-based drugs (Ritalin, Concerta, Focalin) block dopamine reuptake — they prevent your brain from vacuuming up dopamine too quickly, so more stays available. Amphetamine-based drugs (Adderall, Vyvanse, Dexedrine) go further: they also trigger the release of stored dopamine. Neither creates something artificial. They help your brain use its own chemistry more effectively.", type: "info" },
      { id: "EDU-P07-2", text: "Extended-release (ER) and immediate-release (IR) medications have different curve shapes — and that matters for your day. IR medications hit faster (20–30 minutes) but wear off in 3–4 hours, creating peaks and valleys. ER medications release gradually over 8–12 hours for a smoother ride. Some people use an ER base with an IR booster in the afternoon. Your curve shape should match your daily demands.", type: "info" },
      { id: "EDU-P07-3", text: "When medication feels like it’s stopped working, it’s usually not tolerance in the clinical sense. More common causes: increased life demands (more to manage), inadequate sleep (undermines everything), hormonal shifts, or the initial “wow” effect fading into a quieter, still-working baseline. The first week on stimulants can feel dramatic. Settling into a steadier effect is normal, not failure.", type: "info" },
      { id: "EDU-P07-4", text: "Side effects decoded: Appetite suppression is caused by dopamine’s effect on hunger signals — eat before meds kick in and schedule meals by the clock, not by hunger. Dry mouth means increased water needs. Afternoon irritability is often the rebound effect as medication wears off, not a side effect of the drug itself. Heart rate increases of 5–10 bpm are typical and usually safe, but report chest pain or palpitations immediately.", type: "info" },
      { id: "EDU-P07-5", text: "Non-stimulant options work differently and suit different needs. Atomoxetine (Strattera) increases norepinephrine and takes 4–6 weeks to reach full effect — it’s not a quick fix but provides 24-hour coverage with no abuse potential. Bupropion (Wellbutrin) affects both dopamine and norepinephrine. Guanfacine (Intuniv) helps with emotional regulation and impulsivity. These can be used alone or combined with stimulants.", type: "info" },
      { id: "EDU-P07-6", text: "Medication creates a window, not a cure. During your medication window, strategies and skills work better — routines stick, timers get noticed, emotions are more manageable. The goal: use the window to build habits and systems that support you even when the window closes. Note one pattern about your medication this week: when does it kick in, when does it fade, what changes?", type: "action" },
    ],
  },

  {
    id: "EDU-P08",
    title: "The ADHD Tax — Managing Money with ADHD",
    description: "Why your brain wants to spend and how to build a system that works.",
    isFree: false,
    takeawayAction: "Automate one bill payment this week",
    content: [
      { id: "EDU-P08-1", text: "The ADHD tax is real. It’s the extra cost of living with executive function differences: late fees on forgotten bills, duplicate purchases because you forgot you already had one, food delivery because you forgot to defrost dinner, subscriptions you forgot to cancel, impulse buys that felt urgent in the moment. One estimate puts the ADHD tax at hundreds to thousands of dollars per year. It’s not irresponsibility — it’s a brain that struggles with future planning and working memory.", type: "info" },
      { id: "EDU-P08-2", text: "Your brain is wired for NOW rewards. Dopamine fires for immediate gratification, not future savings. When you see something you want, your brain lights up with this will feel good — and the prefrontal cortex that should say but we can’t afford it is slower to respond. Hyperfocus shopping is another pattern: hours researching a category, then buying everything at once in a dopamine-fuelled spree. The shopping itself becomes the stimulating activity.", type: "info" },
      { id: "EDU-P08-3", text: "Automation is the single most powerful financial tool for ADHD. Set up auto-pay for every recurring bill. Set up auto-transfer to savings the day after payday (before your brain can redirect it). Use a separate account for discretionary spending with a weekly auto-transfer. Automation removes the need for remembering, deciding, and initiating — exactly the functions ADHD impairs. Set it once, never think about it again.", type: "info" },
      { id: "EDU-P08-4", text: "The 24-hour rule: for any non-essential purchase over your threshold (pick an amount — maybe £30 or $50), add it to a list instead of buying it. Wait 24 hours. If you still want it tomorrow, buy it. Research on impulse control shows that the urge to buy fades significantly once you’re no longer looking at the item. Most things on the list won’t feel urgent the next day. The ones that do are probably worth buying.", type: "info" },
      { id: "EDU-P08-5", text: "Build an ADHD-friendly money system: Visual tools beat spreadsheets (use an app that shows your spending as a picture, not a table). One debit card for spending (not credit — spending money that doesn’t feel real is dangerous for dopamine-seeking brains). Calendar reminders for annual costs (insurance, subscriptions). And give yourself a judgement-free fun budget — trying to eliminate all impulse spending is unrealistic. Plan for it. Automate one bill this week.", type: "action" },
    ],
  },
];

export function getModuleById(id: string): EducationModule | undefined {
  return EDUCATION_MODULES.find((m) => m.id === id);
}

export function getFreeModules(): EducationModule[] {
  return EDUCATION_MODULES.filter((m) => m.isFree);
}

export function getPremiumModules(): EducationModule[] {
  return EDUCATION_MODULES.filter((m) => !m.isFree);
}
