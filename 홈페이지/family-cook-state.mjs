export const amounts = ['조금', '보통', '듬뿍'];
export const createRecipe = () => ({ stage: 0, perilla: 1, minari: 1, perillaAdded: false, minariAdded: false, stir: 0, name: '우리 가족' });
export function updateRecipe(state, action) {
  switch (action.type) {
    case 'reset': return createRecipe();
    case 'amount':
      if (state.stage > 1 || !Number.isInteger(action.value) || action.value < 0 || action.value > 2) return state;
      return { ...state, [state.stage === 0 ? 'perilla' : 'minari']: action.value, [state.stage === 0 ? 'perillaAdded' : 'minariAdded']: true,
        stir: state[state.stage === 0 ? 'perilla' : 'minari'] === action.value ? state.stir : 0 };
    case 'back': return { ...state, stage: Math.max(0, state.stage - 1) };
    case 'next':
      if (state.stage === 2 && state.stir < 1) return state;
      return { ...state, stage: Math.min(3, state.stage + 1) };
    case 'stir':
      if (state.stage !== 2 || !Number.isFinite(action.value) || action.value <= 0) return state;
      return { ...state, stir: Math.min(1, state.stir + action.value) };
    case 'name': return { ...state, name: String(action.value).slice(0, 24) };
    default: return state;
  }
}
export const recipeTitle = s => `들깨 ${amounts[s.perilla]} · 미나리 ${amounts[s.minari]}`;
