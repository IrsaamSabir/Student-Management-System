const taskReducer = (state, action) => {
  switch (action.type) {
    case 'SET_TASKS':
      return {
        ...state,
        tasks: action.payload,
      };

    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
      };

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id ? action.payload : task
        ),
      };

    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(t => t.id !== action.payload),
      };

    case 'LOGIN':
      return {
        ...state,
        username: action.payload,
      };

    case 'SET_CURRENT_USER':
      return {
        ...state,
        username: action.payload.username,
      };

    case 'LOGOUT':
      return {
        username: null,
        tasks: [],
      };

    default:
      return state;
  }
};

export default taskReducer;
