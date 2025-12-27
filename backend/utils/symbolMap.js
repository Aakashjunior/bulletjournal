// Map specific characters/patterns to Journal Symbols
module.exports = {
    // Simple char mapping
    '.': 'task', // Standard bullet
    '•': 'task',
    '-': 'note',
    'o': 'event',
    'O': 'event',
    '0': 'event',
    'x': 'completed',
    'X': 'completed',
    '>': 'migrated',
    '<': 'migrated',
    '/': 'completed', // or in-progress if you prefer, but standard migration often uses / for half done 
    '*': 'priority',
    '!': 'important',
    '?': 'question',

    // You can extend this with logic in the service
    DEFAULT: 'note'
};
