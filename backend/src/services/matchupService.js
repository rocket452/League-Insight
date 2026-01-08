/**
 * Matchup Service
 * Provides champion matchup advice and strategy tips
 */

const matchupDatabase = {
  // Example matchup data structure
  // In production, this would be loaded from a database or external API
  counters: {
    'Yasuo': {
      'Zed': {
        difficulty: 'hard',
        tips: [
          'Play safe early game, Zed has kill pressure at level 3',
          'Use Wind Wall to block Zed\'s shurikens',
          'Build Plated Steelcaps early for armor',
          'Windwall his ultimate shurikens to negate damage'
        ],
        itemBuild: ['Plated Steelcaps', 'Immortal Shieldbow', 'Wit\'s End']
      },
      'Malphite': {
        difficulty: 'extreme',
        tips: [
          'This is a very difficult matchup',
          'Focus on farming and scaling',
          'Avoid extended trades',
          'Consider roaming to other lanes'
        ],
        itemBuild: ['Berserker\'s Greaves', 'Kraken Slayer', 'Blade of the Ruined King']
      }
    },
    'Zed': {
      'Yasuo': {
        difficulty: 'medium',
        tips: [
          'Look for all-in at level 3',
          'Bait out Wind Wall before using ultimate',
          'Poke with Q from safe distance',
          'Use W to dodge tornadoes'
        ],
        itemBuild: ['Ionian Boots', 'Duskblade', 'Serylda\'s Grudge']
      }
    }
  }
};

/**
 * Get matchup advice for a specific champion pairing
 */
const getMatchupAdvice = async (playerChampion, enemyChampion, role = 'mid') => {
  const matchup = matchupDatabase.counters[playerChampion]?.[enemyChampion];
  
  if (!matchup) {
    return {
      playerChampion,
      enemyChampion,
      role,
      difficulty: 'unknown',
      tips: [
        'No specific matchup data available',
        'Focus on your champion\'s strengths',
        'Watch for enemy power spikes',
        'Communicate with your team'
      ],
      itemBuild: [],
      generalAdvice: getGeneralAdvice(role)
    };
  }
  
  return {
    playerChampion,
    enemyChampion,
    role,
    ...matchup,
    generalAdvice: getGeneralAdvice(role)
  };
};

/**
 * Get general role-based advice
 */
const getGeneralAdvice = (role) => {
  const roleAdvice = {
    'top': [
      'Ward river at 3:00 to spot jungle ganks',
      'Manage wave properly to avoid ganks',
      'Track enemy TP cooldown'
    ],
    'jungle': [
      'Track enemy jungle pathing',
      'Secure scuttle crab vision',
      'Coordinate with laners for ganks'
    ],
    'mid': [
      'Ward both sides for roam safety',
      'Push and roam when possible',
      'Track enemy summ spells'
    ],
    'adc': [
      'Focus on CS and scaling',
      'Communicate with support',
      'Position safely in fights'
    ],
    'support': [
      'Maintain vision control',
      'Roam when ADC is safe',
      'Track enemy summoners'
    ]
  };
  
  return roleAdvice[role.toLowerCase()] || roleAdvice['mid'];
};

module.exports = {
  getMatchupAdvice,
  getGeneralAdvice
};