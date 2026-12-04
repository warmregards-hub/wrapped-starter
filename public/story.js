// Each topic owns a background. Consecutive cards can share one.
export const topics = {
  opening: { name: 'Opening', preset: 'Signal waves', ink: '#d5c4ff' },
  totals: { name: 'Sample counts', preset: 'Spectrum corners', ink: '#a9e7d5' },
  highlights: { name: 'Highlights', preset: 'Ember tide', ink: '#ffb391' },
  signoff: { name: 'Sign-off', preset: 'Lavender corners', ink: '#d4c8ff' }
};

export const cards = [
  { topic: 'opening', title: 'Sample,\nsampley sample!', advanceAfter: 3200 },
  { topic: 'totals', label: 'Samples of samples', count: 12345, caption: 'With more samples than ever.' },
  { topic: 'totals', title: 'Super samples, even.', caption: 'A sample worth a second look.' },
  { topic: 'highlights', label: 'The most sampled', items: ['Sample supreme', 'Sample after sample', 'One more sample'] },
  { topic: 'signoff', title: 'That’s a wrap,\nsample.', caption: 'Same sample time next year?' }
];

// Set a relative URL here to use your own track. The first tap starts playback.
export const soundtrack = null;
