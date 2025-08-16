import React, { useContext, useEffect, useMemo } from 'react';
import {
  Box,
  Button,
  Typography,
  TableContainer,
  Paper,
  Container,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  Fade,
} from '@mui/material';
import {
  Add as AddIcon,
  ExitToApp as LogoutIcon,
  Dashboard as DashboardIcon,
  Assignment as TaskIcon,
  CheckCircle as CompletedIcon,
  Schedule as PendingIcon,
  TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import TaskTable from '../components/TaskTable';

const Dashboard = () => {
  const { state, dispatch } = useContext(AppContext);
  const navigate = useNavigate();

  const currentUser = state.username;

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/current_user', {
          credentials: 'include',
        });
        const data = await res.json();
        console.log('Current user data:', data); // Debug line
        dispatch({ type: 'SET_CURRENT_USER', payload: data });
      } catch (err) {
        console.error('Failed to fetch current user:', err);
      }
    };

    const fetchTasks = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/tasks', {
          credentials: 'include',
        });
        const data = await res.json();
        console.log('Tasks data received:', data); // Debug line
        console.log('First task structure:', data[0]); // Debug line
        dispatch({ type: 'SET_TASKS', payload: data });
      } catch (err) {
        console.error('Failed to fetch tasks:', err);
      }
    };

    fetchCurrentUser();
    fetchTasks();
  }, [dispatch]);

  const handleDelete = async (taskId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this task?');
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        dispatch({ type: 'DELETE_TASK', payload: taskId });
      } else {
        alert('Failed to delete task');
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:5000/api/logout', {
        method: 'POST',
        credentials: 'include',
      });
      dispatch({ type: 'LOGOUT' });
      navigate('/');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const memoizedTasks = useMemo(() => state.tasks || [], [state.tasks]);

  // Calculate task statistics - Fixed to handle actual status values
  const taskStats = useMemo(() => {
    const total = memoizedTasks.length;
    
    // Handle your actual status values
    const completed = memoizedTasks.filter(task => {
      const status = task.status?.toUpperCase();
      return status === 'COMPLETED';
    }).length;
    
    const toDo = memoizedTasks.filter(task => {
      const status = task.status?.toUpperCase();
      return status === 'TO DO' || status === 'TO-DO' || status === 'TODO' || status === 'PENDING';
    }).length;
    
    const blocked = memoizedTasks.filter(task => {
      const status = task.status?.toUpperCase();
      return status === 'BLOCKED';
    }).length;
    
    console.log('Task stats calculation:', { total, completed, toDo, blocked }); // Debug line
    console.log('All task statuses:', memoizedTasks.map(task => task.status)); // Debug line
    
    return { total, completed, toDo, blocked };
  }, [memoizedTasks]);

  const StatCard = ({ title, value, icon, color, bgColor }) => (
    <Card 
      sx={{ 
        height: '100%',
        background: `linear-gradient(135deg, ${bgColor}15 0%, ${bgColor}25 100%)`,
        border: `1px solid ${bgColor}30`,
        borderRadius: 3,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 12px 24px ${bgColor}25`,
        }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography 
              variant="h3" 
              sx={{ 
                fontWeight: 700, 
                color: '#1a1a1a', // Dark color for better contrast
                mb: 1,
                textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)' // White text shadow for better visibility
              }}
            >
              {value}
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                color: '#424242', // Darker gray for better contrast
                fontWeight: 600 // Increased font weight
              }}
            >
              {title}
            </Typography>
          </Box>
          <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      pt: 3,
      pb: 6
    }}>
      <Container maxWidth="xl">
        <Fade in timeout={800}>
          <Box>
            {/* Header Section */}
            <Paper 
              elevation={0}
              sx={{ 
                p: 4, 
                mb: 4, 
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center" gap={3}>
                  <Avatar 
                    sx={{ 
                      width: 64, 
                      height: 64, 
                      bgcolor: 'primary.main',
                      fontSize: '1.5rem',
                      fontWeight: 700
                    }}
                  >
                    {currentUser ? currentUser.charAt(0).toUpperCase() : 'U'}
                  </Avatar>
                  <Box>
                    <Typography 
                      variant="h4" 
                      sx={{ 
                        fontWeight: 700, 
                        background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 1
                      }}
                    >
                      Welcome back, {currentUser || 'User'}!
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      Manage your tasks and stay organized
                    </Typography>
                  </Box>
                </Box>
                
                <Box display="flex" gap={2}>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/create-task')}
                    sx={{
                      borderRadius: 3,
                      px: 3,
                      py: 1.5,
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '1rem',
                      background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                      '&:hover': {
                        background: 'linear-gradient(45deg, #5a6fd8 30%, #6a4190 90%)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(102, 126, 234, 0.6)',
                      }
                    }}
                  >
                    Create New Task
                  </Button>
                  <IconButton
                    onClick={handleLogout}
                    sx={{
                      color: 'error.main',
                      bgcolor: 'error.lighter',
                      '&:hover': {
                        bgcolor: 'error.light',
                        transform: 'scale(1.05)',
                      }
                    }}
                  >
                    <LogoutIcon />
                  </IconButton>
                </Box>
              </Box>
            </Paper>

            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Total Tasks"
                  value={taskStats.total}
                  icon={<TaskIcon />}
                  color="#667eea"
                  bgColor="#667eea"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Completed"
                  value={taskStats.completed}
                  icon={<CompletedIcon />}
                  color="#4caf50"
                  bgColor="#4caf50"
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="In Progress"
                  value={taskStats.toDo}
                  icon={<PendingIcon />}
                  color="#2196f3"
                  bgColor="#2196f3"
                />
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Blocked"
                  value={taskStats.blocked}
                  icon={<TrendingIcon />}
                  color="#9c27b0"
                  bgColor="#9c27b0"
                />
              </Grid>
            </Grid>

            {/* Tasks Table Section */}
            <Paper 
              elevation={0}
              sx={{ 
                borderRadius: 4,
                overflow: 'hidden',
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Box display="flex" alignItems="center" gap={2}>
                  <DashboardIcon sx={{ color: 'primary.main' }} />
                  <Typography 
                    variant="h5" 
                    sx={{ 
                      fontWeight: 600,
                      color: 'text.primary'
                    }}
                  >
                    Your Tasks
                  </Typography>
                  <Chip 
                    label={`${taskStats.total} total`}
                    size="small"
                    sx={{ 
                      bgcolor: 'primary.lighter',
                      color: 'primary.dark',
                      fontWeight: 600
                    }}
                  />
                </Box>
              </Box>
              
              <TableContainer>
                <TaskTable
                  tasks={memoizedTasks}
                  onDelete={handleDelete}
                  currentUser={currentUser}
                />
              </TableContainer>
            </Paper>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
};

export default Dashboard;