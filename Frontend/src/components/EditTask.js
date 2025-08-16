import React, { useEffect, useReducer, useState } from 'react';
import {
  Box, 
  Button, 
  MenuItem, 
  TextField, 
  Typography, 
  Paper,
  Container,
  Fade,
  CircularProgress,
  Alert,
  Avatar,
  IconButton,
  Chip,
  alpha,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Comment as CommentIcon,
  Person as PersonIcon,
  Description as DescriptionIcon,
  Assignment as AssignmentIcon,
  Flag as FlagIcon,
  ArrowBack as ArrowBackIcon,

} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import CommentModal from './CommentModal';

// Initial state
const initialState = {
  taskName: '',
  description: '',
  reporter: '',
  status: '',
  errors: {}
};

// Reducer
function formReducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_ERRORS':
      return { ...state, errors: action.errors };
    case 'SET_ALL_FIELDS':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

const EditTask = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();

  const [state, dispatch] = useReducer(formReducer, initialState);
  const [reporterList, setReporterList] = useState([]);
  const [comment, setComment] = useState('');
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const parseDescription = (desc) => {
    const reporterMatch = desc.match(/Reporter:\s*(.+)/);
    const commentMatch = desc.match(/Comment:\s*(.+)/);
    const mainDesc = desc.split('Reporter:')[0].trim();

    return {
      description: mainDesc,
      reporter: reporterMatch ? reporterMatch[1].split('\n')[0].trim() : '',
      comment: commentMatch ? commentMatch[1].trim() : '',
    };
  };

  useEffect(() => {
    const fetchTaskAndUsers = async () => {
      try {
        setLoading(true);
        
        // Fetch all users
        const usersRes = await fetch('http://localhost:5000/api/users', {
          method: 'GET',
          credentials: 'include',
        });
        if (!usersRes.ok) throw new Error('Failed to fetch users');
        const users = await usersRes.json();
        setReporterList(users.map(user => user.username));

        // Fetch all tasks
        const tasksRes = await fetch('http://localhost:5000/api/tasks', {
          method: 'GET',
          credentials: 'include',
        });
        if (!tasksRes.ok) throw new Error('Failed to fetch tasks');
        const tasks = await tasksRes.json();

        const task = tasks.find((t) => t.id === parseInt(taskId));
        if (!task) throw new Error('Task not found');

        const parsed = parseDescription(task.description);
        dispatch({
          type: 'SET_ALL_FIELDS',
          payload: {
            taskName: task.name,
            description: parsed.description,
            reporter: parsed.reporter,
            status: task.status,
          }
        });
        setComment(parsed.comment);
      } catch (err) {
        console.error('❌ Fetch Error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTaskAndUsers();
  }, [taskId]);

  const validate = () => {
    const errors = {};
    if (!state.taskName.trim()) errors.taskName = 'Task Name is required.';
    if (!state.description.trim()) errors.description = 'Description is required.';
    if (!state.reporter.trim()) errors.reporter = 'Reporter must be selected.';
    if (!state.status.trim()) errors.status = 'Status is required.';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'SET_ERRORS', errors });
      setSubmitting(false);
      return;
    }

    const fullDescription = `${state.description}\nReporter: ${state.reporter}${comment ? `\nComment: ${comment}` : ''}`;

    const updatePayload = {
      name: state.taskName,
      description: fullDescription,
      status: state.status,
    };

    try {
      const res = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload),
      });

      if (!res.ok) {
        throw new Error(`Failed to update task. Status: ${res.status}`);
      }

      // Show success state briefly before navigating
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      console.error('❌ Task update failed:', err);
      setError('Task update failed. Please try again.');
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'TO-DO': return '#2196f3';
      case 'IN-PROGRESS': return '#ff9800';
      case 'BLOCKED': return '#f44336';
      case 'COMPLETED': return '#4caf50';
      default: return '#757575';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Box 
          display="flex" 
          flexDirection="column" 
          alignItems="center" 
          justifyContent="center"
          minHeight="400px"
          gap={3}
        >
          <CircularProgress size={60} thickness={4} />
          <Typography variant="h6" color="text.secondary">
            Loading task details...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error && !loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ borderRadius: 3 }}>
          <Typography variant="h6">{error}</Typography>
        </Alert>
      </Container>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4,
        px: 2,
      }}
    >
      <Container maxWidth="md">
        <Fade in timeout={800}>
          <Box>
            {/* Header */}
            <Paper
              elevation={0}
              sx={{
                p: 4,
                mb: 4,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
              }}
            >
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Box display="flex" alignItems="center" gap={3}>
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    }}
                  >
                    <EditIcon sx={{ fontSize: 30 }} />
                  </Avatar>
                  <Box>
                    <Typography 
                      variant="h4" 
                      sx={{ 
                        fontWeight: 700,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 1,
                      }}
                    >
                      Edit Task
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      Update task details and progress
                    </Typography>
                  </Box>
                </Box>

                <IconButton
                  onClick={() => navigate('/dashboard')}
                  sx={{
                    bgcolor: alpha('#667eea', 0.1),
                    '&:hover': {
                      bgcolor: alpha('#667eea', 0.2),
                      transform: 'scale(1.05)',
                    },
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  <ArrowBackIcon sx={{ color: '#667eea' }} />
                </IconButton>
              </Box>

              {/* Current Status Indicator */}
              {state.status && (
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <Typography variant="body2" color="text.secondary">
                    Current Status:
                  </Typography>
                  <Chip
                    label={state.status}
                    sx={{
                      bgcolor: alpha(getStatusColor(state.status), 0.1),
                      color: getStatusColor(state.status),
                      fontWeight: 600,
                      borderRadius: 2,
                    }}
                  />
                </Box>
              )}
            </Paper>

            {/* Form */}
            <Paper
              elevation={0}
              sx={{
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
                overflow: 'hidden',
              }}
            >
              <Box component="form" onSubmit={handleSubmit}>
                <Box sx={{ p: 4, pb: 2 }}>
                  <Box display="flex" flexDirection="column" gap={3}>
                    {/* Task Name */}
                    <Box>
                      <Box display="flex" alignItems="center" gap={1} mb={2}>
                        <AssignmentIcon sx={{ color: '#667eea', fontSize: 20 }} />
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          Task Name
                        </Typography>
                      </Box>
                      <TextField
                        fullWidth
                        value={state.taskName}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'taskName', value: e.target.value })}
                        error={!!state.errors.taskName}
                        helperText={state.errors.taskName}
                        placeholder="Enter task name..."
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 3,
                            bgcolor: 'rgba(248, 249, 250, 0.8)',
                            '& fieldset': {
                              borderColor: alpha('#667eea', 0.2),
                            },
                            '&:hover fieldset': {
                              borderColor: alpha('#667eea', 0.4),
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: '#667eea',
                              boxShadow: `0 0 0 3px ${alpha('#667eea', 0.1)}`,
                            },
                          },
                        }}
                      />
                    </Box>

                    {/* Description */}
                    <Box>
                      <Box display="flex" alignItems="center" gap={1} mb={2}>
                        <DescriptionIcon sx={{ color: '#667eea', fontSize: 20 }} />
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          Description
                        </Typography>
                      </Box>
                      <TextField
                        fullWidth
                        multiline
                        rows={4}
                        value={state.description}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'description', value: e.target.value })}
                        error={!!state.errors.description}
                        helperText={state.errors.description}
                        placeholder="Describe the task details..."
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 3,
                            bgcolor: 'rgba(248, 249, 250, 0.8)',
                            '& fieldset': {
                              borderColor: alpha('#667eea', 0.2),
                            },
                            '&:hover fieldset': {
                              borderColor: alpha('#667eea', 0.4),
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: '#667eea',
                              boxShadow: `0 0 0 3px ${alpha('#667eea', 0.1)}`,
                            },
                          },
                        }}
                      />
                    </Box>
                    
                    <Box display="flex" gap={3} alignItems="flex-start">
                      {/* Reporter */}
                      <Box flex={1} sx={{ maxWidth: 300 }}>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                          <PersonIcon sx={{ color: '#667eea', fontSize: 20 }} />
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Reporter
                          </Typography>
                        </Box>
                        <TextField
                          fullWidth
                          select
                          value={state.reporter}
                          onChange={(e) =>
                            dispatch({ type: 'SET_FIELD', field: 'reporter', value: e.target.value })
                          }
                          error={!!state.errors.reporter}
                          helperText={state.errors.reporter}
                          sx={{
                            minWidth: 200,
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 3,
                              bgcolor: 'rgba(248, 249, 250, 0.8)',
                              '& fieldset': { borderColor: alpha('#667eea', 0.2) },
                              '&:hover fieldset': { borderColor: alpha('#667eea', 0.4) },
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                boxShadow: `0 0 0 3px ${alpha('#667eea', 0.1)}`,
                              },
                            },
                          }}
                        >
                          {reporterList.map((name) => (
                            <MenuItem key={name} value={name}>
                              <Box display="flex" alignItems="center" gap={2}>
                                <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                                  {name.charAt(0).toUpperCase()}
                                </Avatar>
                                {name}
                              </Box>
                            </MenuItem>
                          ))}
                        </TextField>
                      </Box>

                      {/* Status */}
                      <Box flex={1} sx={{ maxWidth: 300 }}>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                          <FlagIcon sx={{ color: '#667eea', fontSize: 20 }} />
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Status
                          </Typography>
                        </Box>
                        <TextField
                          fullWidth
                          select
                          value={state.status}
                          onChange={(e) =>
                            dispatch({ type: 'SET_FIELD', field: 'status', value: e.target.value })
                          }
                          error={!!state.errors.status}
                          helperText={state.errors.status}
                          sx={{
                            minWidth: 200,
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 3,
                              bgcolor: 'rgba(248, 249, 250, 0.8)',
                              '& fieldset': { borderColor: alpha('#667eea', 0.2) },
                              '&:hover fieldset': { borderColor: alpha('#667eea', 0.4) },
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                boxShadow: `0 0 0 3px ${alpha('#667eea', 0.1)}`,
                              },
                            },
                          }}
                        >
                          {['TO-DO', 'IN-PROGRESS', 'BLOCKED', 'COMPLETED'].map((status) => (
                            <MenuItem key={status} value={status}>
                              <Box display="flex" alignItems="center" gap={2}>
                                <Box
                                  sx={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    bgcolor: getStatusColor(status),
                                  }}
                                />
                                {status}
                              </Box>
                            </MenuItem>
                          ))}
                        </TextField>
                      </Box>
                    </Box>


                    {/* Comment Section */}
                    <Box>
                      <Box display="flex" alignItems="center" justify="space-between" mb={2}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <CommentIcon sx={{ color: '#667eea', fontSize: 20 }} />
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Additional Comments
                          </Typography>
                        </Box>
                        {comment && (
                          <Chip
                            label={`${comment.length} characters`}
                            size="small"
                            sx={{
                              bgcolor: alpha('#4caf50', 0.1),
                              color: '#4caf50',
                            }}
                          />
                        )}
                      </Box>
                      
                      <Paper
                        elevation={0}
                        sx={{
                          p: 3,
                          borderRadius: 3,
                          bgcolor: comment ? alpha('#4caf50', 0.05) : alpha('#f8f9fa', 0.8),
                          border: `2px solid ${comment ? alpha('#4caf50', 0.2) : alpha('#667eea', 0.1)}`,
                          transition: 'all 0.3s ease-in-out',
                          cursor: 'pointer',
                          '&:hover': {
                            borderColor: comment ? alpha('#4caf50', 0.4) : alpha('#667eea', 0.3),
                            boxShadow: `0 8px 25px ${alpha(comment ? '#4caf50' : '#667eea', 0.15)}`,
                          },
                        }}
                        onClick={() => setShowCommentModal(true)}
                      >
                        <Box display="flex" alignItems="center" justify="space-between">
                          <Typography
                            variant="body1"
                            color={comment ? 'text.primary' : 'text.secondary'}
                            sx={{ fontStyle: comment ? 'normal' : 'italic' }}
                          >
                            {comment || 'Click to add additional comments...'}
                          </Typography>
                          <Button
                            variant="outlined"
                            size="small"
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              borderColor: alpha('#667eea', 0.3),
                              color: '#667eea',
                            }}
                          >
                            {comment ? 'Edit' : 'Add'} Comment
                          </Button>
                        </Box>
                      </Paper>
                    </Box>
                  </Box>
                </Box>

                {/* Action Buttons */}
                <Box
                  sx={{
                    p: 4,
                    pt: 2,
                    background: alpha('#f8f9fa', 0.5),
                    borderTop: `1px solid ${alpha('#667eea', 0.1)}`,
                  }}
                >
                  <Box display="flex" justify="flex-end" gap={2}>
                    <Button
                      variant="outlined"
                      size="large"
                      onClick={() => navigate('/dashboard')}
                      disabled={submitting}
                      sx={{
                        borderRadius: 3,
                        px: 4,
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: 600,
                        borderColor: alpha('#000', 0.2),
                        color: 'text.secondary',
                        '&:hover': {
                          borderColor: alpha('#000', 0.4),
                          bgcolor: alpha('#000', 0.05),
                        },
                      }}
                    >
                      Cancel
                    </Button>

                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={submitting}
                      startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                      sx={{
                        borderRadius: 3,
                        px: 6,
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '1.1rem',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                          transform: 'translateY(-2px)',
                          boxShadow: '0 12px 35px rgba(102, 126, 234, 0.5)',
                        },
                        '&:disabled': {
                          background: alpha('#667eea', 0.3),
                          transform: 'none',
                          boxShadow: 'none',
                        },
                        transition: 'all 0.3s ease-in-out',
                      }}
                    >
                      {submitting ? 'Updating...' : 'Update Task'}
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Paper>
          </Box>
        </Fade>
      </Container>

      {/* Comment Modal */}
      <CommentModal
        open={showCommentModal}
        onClose={() => setShowCommentModal(false)}
        onSave={(value) => {
          setComment(value);
          setShowCommentModal(false);
        }}
        value={comment}
      />
    </Box>
  );
};

export default EditTask;