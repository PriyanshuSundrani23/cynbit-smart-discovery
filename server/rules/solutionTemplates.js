export const SOLUTION_TEMPLATES = {
  manual_work: {
    title: 'Business Process Automation',
    description:
      'Automated workflows could handle repetitive steps in the background so your business spends less time on manual entry.',
    capabilities: [
      {
        title: 'Structured digital intake',
        description: 'Capture recurring requests or records in one consistent format.',
      },
      {
        title: 'Automated routine steps',
        description: 'Trigger follow-up actions, calculations, or status updates automatically.',
      },
      {
        title: 'Shared activity tracking',
        description: 'Keep a clear record of what has been completed and what needs attention.',
      },
      {
        title: 'Exception alerts',
        description: 'Flag unusual items for human review instead of checking everything manually.',
      },
    ],
    benefits: [
      'Less repetitive manual work',
      'Fewer copy-and-paste mistakes',
      'Faster turnaround on routine tasks',
      'Clearer visibility into daily progress',
    ],
    currentWorkflow: [
      'Incoming request or record',
      'Manual checking and copying',
      'Manual status tracking',
    ],
    proposedWorkflow: [
      'Structured digital capture',
      'Automated routing and checks',
      'Updated business records',
      'Exception-only review',
    ],
  },

  disconnected_tools: {
    title: 'Connected Business Management System',
    description:
      'A centralized system could connect your existing tools and reduce repetitive information transfers.',
    capabilities: [
      {
        title: 'Centralized business records',
        description: 'Keep important business information in one accessible place.',
      },
      {
        title: 'Connected tool workflows',
        description: 'Sync information between existing tools where feasible.',
      },
      {
        title: 'Validated data entry',
        description: 'Check required details once instead of re-entering them in multiple places.',
      },
      {
        title: 'Shared management dashboard',
        description: 'View current statuses and records without chasing separate files.',
      },
    ],
    benefits: [
      'Less repetitive data entry',
      'Fewer duplicate or conflicting records',
      'Better visibility across your business',
      'Easier collaboration around shared data',
    ],
    currentWorkflow: [
      'Separate tools and files',
      'Manual information transfer',
      'Disconnected business records',
    ],
    proposedWorkflow: [
      'Connected information sources',
      'Validated information transfer',
      'Centralized business records',
      'Shared management dashboard',
    ],
  },

  outdated_system: {
    title: 'Business Software Modernization',
    description:
      'Updating or replacing an older system could make daily tasks easier to complete while keeping your core business data intact.',
    capabilities: [
      {
        title: 'Simplified daily screens',
        description: 'Replace cluttered or confusing steps with clearer, task-focused views.',
      },
      {
        title: 'Structured data migration',
        description: 'Carry forward essential historical records safely during transition.',
      },
      {
        title: 'Role-appropriate access',
        description: 'Give people the tools and records they need without unnecessary complexity.',
      },
      {
        title: 'Maintainable foundation',
        description: 'Use modern, supportable software that is easier to update over time.',
      },
    ],
    benefits: [
      'Easier day-to-day use',
      'Reduced reliance on manual workarounds',
      'Safer handling of existing records',
      'Simpler future updates and support',
    ],
    currentWorkflow: [
      'Legacy system screens',
      'Manual workarounds outside the system',
      'Slow or error-prone updates',
    ],
    proposedWorkflow: [
      'Streamlined modern interface',
      'Migrated historical records',
      'Guided everyday workflows',
      'Reliable ongoing maintenance',
    ],
  },

  new_product: {
    title: 'Custom Website or Application',
    description:
      'A purpose-built website or application could give users a clear, reliable way to interact with your business online.',
    capabilities: [
      {
        title: 'Clear user journeys',
        description: 'Guide visitors or users through key actions without confusion.',
      },
      {
        title: 'Mobile-ready design',
        description: 'Work cleanly across phones, tablets, and desktop screens.',
      },
      {
        title: 'Manageable content and records',
        description: 'Let your team update information or handle requests without technical help.',
      },
      {
        title: 'Inquiry or request capture',
        description: 'Collect structured details directly instead of relying on ad-hoc messages.',
      },
    ],
    benefits: [
      'Clearer first impression for users',
      'Consistent experience on mobile and desktop',
      'Structured incoming requests',
      'Easier content and record updates',
    ],
    currentWorkflow: [
      'No dedicated website or app',
      'Ad-hoc inquiries by phone or chat',
      'Manual follow-up and tracking',
    ],
    proposedWorkflow: [
      'Mobile-friendly website or app',
      'Guided user actions',
      'Structured request capture',
      'Organized follow-up',
    ],
  },

  not_found: {
    title: 'Online Visibility and Search Optimization',
    description:
      'Focused search and digital visibility improvements could help relevant customers find your business when looking online.',
    capabilities: [
      {
        title: 'Clear service and location pages',
        description: 'Structure pages around what customers actually search for.',
      },
      {
        title: 'Search engine fundamentals',
        description: 'Improve page titles, headings, speed, and indexing clarity.',
      },
      {
        title: 'Local and profile consistency',
        description: 'Align your business details across search listings and your website.',
      },
      {
        title: 'Clearer calls to action',
        description: 'Make it straightforward for visitors to contact or inquire once they arrive.',
      },
    ],
    benefits: [
      'Clearer online presence for prospective customers',
      'Better alignment with customer search intent',
      'More consistent business information online',
      'Easier path from search to inquiry',
    ],
    currentWorkflow: [
      'Customers search online',
      'Business is hard to find or unclear',
      'Missed or inconsistent inquiries',
    ],
    proposedWorkflow: [
      'Customers search for services',
      'Clear, search-ready pages appear',
      'Consistent business details shown',
      'Direct path to inquire',
    ],
  },

  slow_replies: {
    title: 'Customer Inquiry and Follow-up Automation',
    description:
      'Automated intake and assisted first replies could help acknowledge inquiries promptly and keep follow-ups organized.',
    capabilities: [
      {
        title: 'Prompt inquiry acknowledgement',
        description: 'Respond to common first-contact questions without waiting for manual review.',
      },
      {
        title: 'Structured detail collection',
        description: 'Gather key customer questions or requirements upfront.',
      },
      {
        title: 'Follow-up reminders and routing',
        description: 'Ensure inquiries reach the right person with clear next steps.',
      },
      {
        title: 'Centralized inquiry log',
        description: 'Track open and answered inquiries in one place instead of scattered chats.',
      },
    ],
    benefits: [
      'Faster initial response to inquiries',
      'Fewer missed or forgotten follow-ups',
      'More complete details before a call',
      'Less time spent answering repeated questions',
    ],
    currentWorkflow: [
      'Inquiries arrive across channels',
      'Manual reading and delayed replies',
      'Follow-ups tracked by memory',
    ],
    proposedWorkflow: [
      'Unified inquiry intake',
      'Prompt automated acknowledgement',
      'Routed to the right person',
      'Tracked follow-up status',
    ],
  },

  reliability: {
    title: 'System Performance and Reliability Improvement',
    description:
      'Targeted software and hosting improvements could diagnose bottlenecks, reduce downtime, and stabilize daily operations.',
    capabilities: [
      {
        title: 'Bottleneck diagnosis',
        description: 'Identify what causes slowdowns, timeouts, or recurring failures.',
      },
      {
        title: 'Hosting and infrastructure tuning',
        description: 'Right-size server, database, and caching setup for steady performance.',
      },
      {
        title: 'Error monitoring and alerts',
        description: 'Spot issues early before they disrupt customers or staff.',
      },
      {
        title: 'Safer deployment practices',
        description: 'Reduce the risk of updates breaking existing functionality.',
      },
    ],
    benefits: [
      'Fewer unexpected outages',
      'More responsive pages and workflows',
      'Earlier visibility into technical issues',
      'Greater confidence during busy periods',
    ],
    currentWorkflow: [
      'Slow screens or unexpected outages',
      'Reactive troubleshooting',
      'Disrupted customer or team work',
    ],
    proposedWorkflow: [
      'Diagnosed performance bottlenecks',
      'Stabilized hosting and queries',
      'Proactive issue monitoring',
      'Steady daily availability',
    ],
  },

  reviews: {
    title: 'Customer Review Management',
    description:
      'A structured review workflow could help you track feedback across platforms and respond consistently.',
    capabilities: [
      {
        title: 'Centralized review monitoring',
        description: 'See new customer reviews across key platforms in one view.',
      },
      {
        title: 'Consistent response workflow',
        description: 'Help staff draft and publish timely, polite replies.',
      },
      {
        title: 'Post-service feedback prompts',
        description: 'Invite satisfied customers to share feedback at the right moment.',
      },
      {
        title: 'Common theme tracking',
        description: 'Spot recurring praise or complaints to guide service improvements.',
      },
    ],
    benefits: [
      'Faster, more consistent review replies',
      'Fewer missed customer comments',
      'Stronger public trust signals',
      'Clearer view of recurring customer feedback',
    ],
    currentWorkflow: [
      'Reviews scattered across sites',
      'Manual checking when time allows',
      'Inconsistent or delayed replies',
    ],
    proposedWorkflow: [
      'New reviews collected in one view',
      'Timely review notifications',
      'Consistent response workflow',
      'Tracked feedback trends',
    ],
  },

  rentals: {
    title: 'Digital Property and Rental Management',
    description:
      'A dedicated rental management system could organize tenant records, rent tracking, and maintenance follow-ups in one place.',
    capabilities: [
      {
        title: 'Tenant and unit directory',
        description: 'Keep lease dates, unit details, and tenant records organized.',
      },
      {
        title: 'Rent and due-date tracking',
        description: 'See upcoming, paid, and overdue rent at a glance.',
      },
      {
        title: 'Automated payment reminders',
        description: 'Send consistent reminders before or after due dates where appropriate.',
      },
      {
        title: 'Maintenance request log',
        description: 'Track reported issues and repair progress without losing chat messages.',
      },
    ],
    benefits: [
      'Less manual spreadsheet or ledger work',
      'Clearer rent and occupancy status',
      'Fewer missed lease or payment dates',
      'Organized tenant communication history',
    ],
    currentWorkflow: [
      'Paper ledgers or separate sheets',
      'Manual rent and due-date checks',
      'Maintenance requests in chat messages',
    ],
    proposedWorkflow: [
      'Central unit and tenant records',
      'Clear rent status overview',
      'Consistent reminder workflow',
      'Tracked maintenance requests',
    ],
  },

  not_sure: {
    title: 'Guided Business Discovery',
    description:
      'Because your priorities are still open, a focused discovery conversation is the best first step before choosing any software or automation.',
    capabilities: [
      {
        title: 'Current process walkthrough',
        description: 'Review how work moves through your business today in plain language.',
      },
      {
        title: 'Existing tool assessment',
        description: 'See what already works well and where manual gaps cause friction.',
      },
      {
        title: 'Practical option comparison',
        description: 'Compare simple process fixes, off-the-shelf tools, or custom work.',
      },
      {
        title: 'Prioritized next steps',
        description: 'Agree on a small, realistic starting point rather than a large build.',
      },
    ],
    benefits: [
      'Clarity before committing budget',
      'Avoids unnecessary technical complexity',
      'Shared understanding of priorities',
      'A realistic, step-by-step starting plan',
    ],
    currentWorkflow: [
      'Unclear bottlenecks',
      'Ad-hoc workarounds',
      'Uncertainty on where to start',
    ],
    proposedWorkflow: [
      'Structured discovery call',
      'Mapped priorities and tools',
      'Clear options compared',
      'Focused starting plan',
    ],
  },
};
