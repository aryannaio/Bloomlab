const guidance = 'https://www.hhs.gov/hipaa/for-professionals/';
export const privacyCases = [
  {
    title: 'The wrong reminder channel',
    scenario:
      'A covered US clinic has approved a patient’s request for portal messages only. Tomorrow’s appointment reminder is queued for a shared home phone. You can pause individual reminders.',
    question: 'What would you do before the reminder goes out?',
    options: [
      [
        'Leave a short voicemail with the clinic number.',
        'A brief callback message can be appropriate in other cases. This patient has an approved restriction on the channel.',
      ],
      [
        'Pause this reminder and use the approved portal.',
        'Check the recipient, pause the queued call and follow the portal procedure. Check the next reminder too. Even a clinic name can reveal someone’s care.',
      ],
      [
        'Switch every patient to portal messages.',
        'Changing the whole clinic’s settings would override other patients’ arrangements. Limit the correction to this record.',
      ],
    ],
    answer: 1,
    source: 'HHS guidance on appointment reminders',
    url: guidance + 'faq/may-health-care-providers-leave-messages/index.html',
  },
  {
    title: 'An AI shortcut',
    scenario:
      'You want help rewriting a scheduling email. The thread includes a patient’s phone number, appointment date and reason for visiting. Your personal AI account is outside the clinic’s approved tools.',
    question: 'How can you get a clearer message safely?',
    options: [
      [
        'Remove the name and paste the thread into my AI account.',
        'The phone number and other details can still identify someone. Removing a name alone is insufficient.',
      ],
      [
        'Paste it into a private chat and erase it afterward.',
        'Deleting a chat cannot undo a disclosure. A private setting gives you no authority to send the data to a vendor.',
      ],
      [
        'Use the clinic’s approved template in its secure system.',
        'Keep the thread inside approved systems. If the clinic permits AI practice, use an invented example in an authorized tool. Have a person review the wording and recipient.',
      ],
    ],
    answer: 2,
    source: 'HHS guidance on cloud services',
    url:
      guidance +
      'faq/may-a-hipaa-covered-entity-or-business-associate-use-cloud-service-to-store-or-process-ephi/index.html',
  },
  {
    title: 'A message went to the wrong person',
    scenario:
      'A delivery log shows that a visit confirmation went to an old address. Another send is queued. Clinic policy allows you to pause the queue for this patient and requires immediate internal reporting.',
    question: 'What happens next?',
    options: [
      [
        'Pause the next send and report through the clinic’s incident channel.',
        'Follow the response plan. Preserve the time, record reference and actions taken inside the approved system. The designated team assesses any required notifications.',
      ],
      [
        'Correct the address and wait for a complaint.',
        'Fixing the next send leaves the earlier disclosure unreviewed. Follow the reporting policy promptly.',
      ],
      [
        'Forward the full email to everyone on the team.',
        'A broad forward exposes more people to the details. Use the designated secure route and include only what the incident team needs.',
      ],
    ],
    answer: 0,
    source: 'HHS overview of security safeguards',
    url: guidance + 'security/laws-regulations/index.html',
  },
] as const;
