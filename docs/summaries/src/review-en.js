/**
 * "Weak spots" chapter: a review of the six themes behind the errors in the
 * first official simulation. It exists only in the app, where build-app.js
 * places it before the summaries; it is not part of the Word documents.
 *
 * Same block structure as review.js (the Italian version), including `see`:
 * the summary chapters to study further, by id.
 */
module.exports = {
  id: 'review',
  title: 'Weak spots',
  meta: 'Targeted review · the six themes behind the errors in the first official simulation',
  seeLabel: 'Read more:',
  blocks: [
    { t: 'p', v: 'In the first official simulation 18 answers out of 50 were wrong, and all of them fall into six themes. For each one you will find the distinction to get clear and the summary chapter where you can study it further. The app\'s exam simulation practises the same themes.' },

    { t: 'h3', v: '1 · Recognizing the task from its purpose' },
    { t: 'p', v: 'Six errors: the scenario describes an activity and asks which task you are performing. You recognize the task by its purpose, not by the words in the scenario.' },
    { t: 'table', head: ['Task', 'You recognize it when you…'], widths: [3400, 5600], rows: [
      ['Plan Business Analysis Governance', 'decide HOW decisions are made: reviews, change control, approvals, prioritization.'],
      ['Plan Business Analysis Approach', 'choose the method, activities, tasks and deliverables of the analysis work.'],
      ['Plan Business Analysis Information Management', 'decide where information is stored, who can access it and at what level of detail. With stakeholders spread across the country, you need a repository with shared access.'],
      ['Communicate Business Analysis Information', 'deliver information, status reports included, in the format and level of detail each audience needs, for a shared understanding.'],
      ['Manage Stakeholder Collaboration', 'keep stakeholders engaged and committed to a common goal.'],
      ['Trace Requirements and Designs', 'align requirements and designs across levels, assess the impact of a change, look for gaps and inconsistencies.'],
      ['Maintain Requirements and Designs', 'keep requirements and designs accurate and reusable beyond the initiative.'],
      ['Assess Requirement and Design Changes', 'evaluate the implications of a proposed change before a decision is made.']
    ]},
    { t: 'key', v: 'In the official simulation the tasks carry the names used in The Business Analysis Standard, such as Trace Requirements and Designs and Assess Requirement and Design Changes. In BABOK v3 they are Trace Requirements and Assess Requirements Changes: recognize them by the verb.' },
    { t: 'trap', v: 'The BACCM in the requirements life cycle: Value means maintaining requirements for reuse beyond the current initiative. Tracing requirements and designs to solution components is Solution; managing how proposed changes are evaluated is Change.' },
    { t: 'see', v: [4, 7, 8] },

    { t: 'h3', v: '2 · KPIs and indicators' },
    { t: 'ul', v: [
      'A KPI measures progress towards a strategic goal or objective. Counting the outputs produced falls within the definition of an indicator, but does not make it a KPI.',
      'After implementation, metrics and KPIs show whether the solution is leading to the desired business outcomes. Data gathered beforehand, such as complaints already logged, cannot tell you that.',
      'To support the claim that a product succeeded you need an indicator that looks at the customer, such as satisfaction or positive ratings. Order turnaround time is an operational, process indicator.'
    ]},
    { t: 'see', v: [8, 'A'] },

    { t: 'h3', v: '3 · The BACCM in scenarios' },
    { t: 'p', v: 'Two errors: you need to recognize the BACCM concept in the scenario, and to pick the answer that covers the concepts.' },
    { t: 'table', head: ['Concept', 'In the scenario it is…'], widths: [2200, 6800], rows: [
      ['Solution', 'what you propose or deliver: a system, a feature, a new process.'],
      ['Context', 'the circumstances that influence the change and are influenced by it: an audit, a law, the market, the culture.'],
      ['Need', 'the problem or opportunity to be addressed.'],
      ['Change', 'the transformation in response to the need.'],
      ['Stakeholder', 'anyone with a relationship to the change, the need or the solution.'],
      ['Value', 'the worth, importance or usefulness of something to a stakeholder, within a context.']
    ]},
    { t: 'key', v: 'When a question asks how to maximize value, pick the answer that names the BACCM concepts: stakeholder needs, context, business environment. A purely technical option, however sensible, does not cover them.' },
    { t: 'see', v: [1] },

    { t: 'h3', v: '4 · Approaches, requirements and designs' },
    { t: 'ul', v: [
      'Adaptive: little formal documentation, ongoing stakeholder collaboration, incremental and prioritized requirements. Predictive: formal documentation and a scope defined before value is delivered.',
      'Requirements and designs are developed iteratively and in parallel, each influencing the other. Done in sequence, with requirements finalized before design starts, the two-way exchange is lost.'
    ]},
    { t: 'see', v: [3] },

    { t: 'h3', v: '5 · Mindset and delivery models' },
    { t: 'ul', v: [
      'Choosing between a predictive and an adaptive approach to suit the situation is "deciding how to approach the work", one of the six deliberate practices of the mindset. Adaptability, by contrast, is adjusting your own behavioural style.',
      'Center of Excellence: a specialized unit that standardizes foundational practices and then disperses them across the organization. Community of Practice: a collaborative space for sharing, not a hierarchy of experts, which would not fit a flat organization.'
    ]},
    { t: 'see', v: [2, 3] },

    { t: 'h3', v: '6 · Technique details' },
    { t: 'table', head: ['Technique', 'The detail to remember'], widths: [2800, 6200], rows: [
      ['10.40 Root Cause Analysis', 'Four activities: problem statement definition, data collection, cause identification, action identification. It is the last one that prevents or minimizes the recurrence of the problem.'],
      ['10.48 User Stories', 'They deliver value in small increments; they are not meant for long-term knowledge retention. To keep the big picture in view, add visual artifacts alongside them.'],
      ['10.10 Collaborative Games', 'They explore knowledge in ways that may not occur in normal interactions. Every participant has insights to share, and drawing them out is the facilitator\'s job: it is not about rewarding the most active.']
    ]},
    { t: 'see', v: ['A'] },

    { t: 'h3', v: 'The method for scenarios' },
    { t: 'p', v: 'For every scenario, first work out what is being asked: a task, a concept or an action. Then discard the answers that are true in general but beside the point: with BEST, MOST and FIRST, the winning option is the one that solves that exact case.' }
  ]
};
