import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Card,
  CardContent,
  Chip,
  Avatar,
  Stack,
  CircularProgress,
  Alert,
  Container,
  Fade,
  IconButton,
  Divider
} from '@mui/material';
import {
  ArrowBack,
  Person,
  Description,
  Comment,
  Schedule,
  Assignment,
  StarBorder
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { styled } from '@mui/material/styles';

// Compact styled components for professional look
const StyledPaper = styled(Paper)(({ theme }) => ({
  background: '#ffffff',
  borderRadius: theme.spacing(2),
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  overflow: 'hidden',
  border: '1px solid #e5e7eb',
}));

const HeroSection = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  padding: theme.spacing(2.5, 3),
}));

const InfoCard = styled(Card)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  borderRadius: theme.spacing(1.5),
  border: '1px solid #e5e7eb',
  background: '#ffffff',
  boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
  '&:hover': {
    boxShadow: '0 4px 8px rgba(0,0,0,0.08)',
  }
}));

const CommentCard = styled(Card)(({ theme }) => ({
  marginBottom: theme.spacing(1),
  borderRadius: theme.spacing(1),
  border: '1px solid #f3f4f6',
  background: '#fafafa',
  boxShadow: 'none',
  '&:last-child': {
    marginBottom: 0,
  }
}));

const ActionButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  textTransform: 'none',
  fontWeight: 600,
  padding: theme.spacing(1, 3),
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
}));

const StatusChip = styled(Chip)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  fontWeight: 600,
  fontSize: '0.75rem',
  height: '28px',
  textTransform: 'capitalize',
}));

const LoadingContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '300px',
  gap: '16px',
});

const SectionHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(1.5),
}));

const ViewTask = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('http://localhost:5000/api/tasks', {
          method: 'GET',
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const found = data.find(t => String(t.id) === String(taskId));
        
        if (found) {
          setTask(found);
        } else {
          setError('Task not found');
        }
      } catch (err) {
        console.error('Error fetching task:', err);
        setError('Failed to fetch task details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskId]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    const statusColors = {
      'pending': { bg: '#fef3c7', color: '#92400e' },
      'in-progress': { bg: '#dbeafe', color: '#1e40af' },
      'completed': { bg: '#d1fae5', color: '#065f46' },
      'cancelled': { bg: '#fee2e2', color: '#991b1b' },
    };
    return statusColors[status?.toLowerCase()] || { bg: '#f3f4f6', color: '#374151' };
  };

  const getPriorityColor = (priority) => {
    const priorityColors = {
      'low': '#10b981',
      'medium': '#f59e0b',
      'high': '#ef4444',
      'urgent': '#dc2626',
    };
    return priorityColors[priority?.toLowerCase()] || '#6b7280';
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Fade in={loading}>
          <LoadingContainer>
            <CircularProgress size={40} thickness={4} sx={{ color: '#667eea' }} />
            <Typography variant="body1" color="text.secondary">
              Loading task details...
            </Typography>
          </LoadingContainer>
        </Fade>
      </Container>
    );
  }

  if (error || !task) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Fade in={true}>
          <StyledPaper sx={{ p: 4, textAlign: 'center' }}>
            <Avatar 
              sx={{ 
                width: 60, 
                height: 60, 
                mx: 'auto', 
                mb: 2,
                bgcolor: '#fee2e2',
                color: '#dc2626'
              }}
            >
              <Assignment sx={{ fontSize: 30 }} />
            </Avatar>
            <Typography variant="h5" gutterBottom fontWeight="600" color="text.primary">
              {error || 'Task Not Found'}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              The requested task could not be found or you don't have permission to view it.
            </Typography>
            
            <ActionButton
              variant="contained"
              startIcon={<ArrowBack />}
              onClick={() => navigate('/dashboard')}
              sx={{ 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white'
              }}
            >
              Back to Dashboard
            </ActionButton>
          </StyledPaper>
        </Fade>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Fade in={true} timeout={600}>
        <StyledPaper>
          {/* Compact Hero Section */}
          <HeroSection>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box display="flex" alignItems="center" gap={2}>
                <IconButton
                  onClick={() => navigate('/dashboard')}
                  sx={{ 
                    color: 'white', 
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' }
                  }}
                  size="small"
                >
                  <ArrowBack />
                </IconButton>
                <Box>
                  <Typography variant="h5" fontWeight="700" gutterBottom>
                    {task.name || 'Task Details'}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Task #{taskId} • Created {formatDate(task.created_at).split(',')[0]}
                  </Typography>
                </Box>
              </Box>
              
              <Avatar sx={{ width: 40, height: 40, bgcolor: 'rgba(255,255,255,0.2)' }}>
                <StarBorder sx={{ fontSize: 20 }} />
              </Avatar>
            </Box>
          </HeroSection>

          <Box sx={{ p: 3 }}>
            {/* Status and Priority Section */}
            <Stack 
              direction="row" 
              spacing={1} 
              sx={{ mb: 3 }}
              justifyContent="center"
            >
              {task.status && (
                <StatusChip
                  label={task.status}
                  size="small"
                  sx={{
                    backgroundColor: getStatusColor(task.status).bg,
                    color: getStatusColor(task.status).color,
                  }}
                />
              )}
              {task.priority && (
                <StatusChip
                  label={`${task.priority} Priority`}
                  variant="outlined"
                  size="small"
                  sx={{
                    borderColor: getPriorityColor(task.priority),
                    color: getPriorityColor(task.priority),
                  }}
                />
              )}
            </Stack>

            <Stack spacing={2}>
              {/* Task Description */}
              <InfoCard>
                <CardContent sx={{ p: 2.5 }}>
                  <SectionHeader>
                    <Avatar sx={{ bgcolor: '#667eea', width: 32, height: 32 }}>
                      <Description sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Typography variant="h6" fontWeight="600" color="text.primary">
                      Description
                    </Typography>
                  </SectionHeader>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.6}>
                    {task.description || 'No description provided for this task.'}
                  </Typography>
                </CardContent>
              </InfoCard>

              {/* Reporter Information */}
              <InfoCard>
                <CardContent sx={{ p: 2.5 }}>
                  <SectionHeader>
                    <Avatar sx={{ bgcolor: '#10b981', width: 32, height: 32 }}>
                      <Person sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Typography variant="h6" fontWeight="600" color="text.primary">
                      Reporter
                    </Typography>
                  </SectionHeader>
                  <Typography variant="body1" color="text.secondary" fontWeight="500">
                    {task.reporter || 'Unknown Reporter'}
                  </Typography>
                </CardContent>
              </InfoCard>

              {/* Timeline Section */}
              {(task.created_at || task.updated_at || task.due_date) && (
                <InfoCard>
                  <CardContent sx={{ p: 2.5 }}>
                    <SectionHeader>
                      <Avatar sx={{ bgcolor: '#f59e0b', width: 32, height: 32 }}>
                        <Schedule sx={{ fontSize: 18 }} />
                      </Avatar>
                      <Typography variant="h6" fontWeight="600" color="text.primary">
                        Timeline
                      </Typography>
                    </SectionHeader>
                    <Stack spacing={1.5}>
                      {task.created_at && (
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2" fontWeight="500" color="text.primary">
                            Created
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(task.created_at)}
                          </Typography>
                        </Box>
                      )}
                      {task.updated_at && (
                        <>
                          <Divider sx={{ opacity: 0.3 }} />
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="body2" fontWeight="500" color="text.primary">
                              Last Updated
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {formatDate(task.updated_at)}
                            </Typography>
                          </Box>
                        </>
                      )}
                      {task.due_date && (
                        <>
                          <Divider sx={{ opacity: 0.3 }} />
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="body2" fontWeight="500" color="text.primary">
                              Due Date
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {formatDate(task.due_date)}
                            </Typography>
                          </Box>
                        </>
                      )}
                    </Stack>
                  </CardContent>
                </InfoCard>
              )}

              {/* Comments Section */}
              <InfoCard>
                <CardContent sx={{ p: 2.5 }}>
                  <SectionHeader>
                    <Avatar sx={{ bgcolor: '#8b5cf6', width: 32, height: 32 }}>
                      <Comment sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Typography variant="h6" fontWeight="600" color="text.primary">
                      Comments ({task.comments?.length || 0})
                    </Typography>
                  </SectionHeader>

                  {task.comments && task.comments.length > 0 ? (
                    <Stack spacing={1}>
                      {task.comments.map((comment, idx) => (
                        <CommentCard key={idx}>
                          <CardContent sx={{ py: 1.5, px: 2 }}>
                            <Typography variant="body2" gutterBottom lineHeight={1.5}>
                              {comment.text}
                            </Typography>
                            <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                              {comment.created_at && (
                                <Typography variant="caption" color="text.secondary">
                                  {formatDate(comment.created_at)}
                                </Typography>
                              )}
                              {comment.author && (
                                <Typography variant="caption" color="text.secondary">
                                  by {comment.author}
                                </Typography>
                              )}
                            </Stack>
                          </CardContent>
                        </CommentCard>
                      ))}
                    </Stack>
                  ) : (
                    <Alert 
                      severity="info" 
                      sx={{ 
                        borderRadius: 1,
                        fontSize: '0.875rem',
                        '& .MuiAlert-message': { py: 0 }
                      }}
                    >
                      No comments have been added to this task yet.
                    </Alert>
                  )}
                </CardContent>
              </InfoCard>
            </Stack>

            {/* Action Button */}
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <ActionButton
                variant="contained"
                startIcon={<ArrowBack />}
                onClick={() => navigate('/dashboard')}
                sx={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white'
                }}
              >
                Back to Dashboard
              </ActionButton>
            </Box>
          </Box>
        </StyledPaper>
      </Fade>
    </Container>
  );
};

export default ViewTask;