import React from 'react';
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Avatar,
  Box,
  IconButton,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CompletedIcon,
  Schedule as PendingIcon,
  TrendingUp as InProgressIcon,
  Assignment as TaskIcon,
  Block as BlockedIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export default function TaskTable({ tasks, onDelete, currentUser }) {
  const navigate = useNavigate();

  const getStatusChip = (status) => {
    console.log('Processing status:', status); // Debug line
    
    // Normalize status to handle your actual status values
    const normalizedStatus = status?.toUpperCase().replace(/[-\s]/g, '');
    
    const statusConfig = {
      // Handle COMPLETED status
      COMPLETED: {
        color: '#4caf50',
        bgColor: '#4caf50',
        icon: <CompletedIcon sx={{ fontSize: 16 }} />,
        label: 'Completed'
      },
      // Handle TO DO variations (To Do, TO-DO, TODO)
      TODO: {
        color: '#2196f3',
        bgColor: '#2196f3',
        icon: <PendingIcon sx={{ fontSize: 16 }} />,
        label: 'To Do'
      },
      // Handle BLOCKED status
      BLOCKED: {
        color: '#9c27b0',
        bgColor: '#9c27b0',
        icon: <BlockedIcon sx={{ fontSize: 16 }} />,
        label: 'Blocked'
      },
      // Handle IN PROGRESS variations
      INPROGRESS: {
        color: '#ff9800',
        bgColor: '#ff9800',
        icon: <InProgressIcon sx={{ fontSize: 16 }} />,
        label: 'In Progress'
      },
      // Fallback for PENDING
      PENDING: {
        color: '#f44336',
        bgColor: '#f44336',
        icon: <PendingIcon sx={{ fontSize: 16 }} />,
        label: 'Pending'
      }
    };

    const config = statusConfig[normalizedStatus] || statusConfig.TODO;

    return (
      <Chip
        icon={config.icon}
        label={config.label}
        size="small"
        sx={{
          backgroundColor: alpha(config.bgColor, 0.1),
          color: config.color,
          border: `1px solid ${alpha(config.bgColor, 0.3)}`,
          fontWeight: 600,
          '& .MuiChip-icon': {
            color: config.color
          }
        }}
      />
    );
  };

  const ActionButton = ({ onClick, color = 'primary', icon, tooltip, variant = 'outlined' }) => (
    <Tooltip title={tooltip} arrow>
      <IconButton
        onClick={onClick}
        size="small"
        sx={{
          color: color === 'error' ? 'error.main' : 'primary.main',
          bgcolor: color === 'error' ? alpha('#f44336', 0.1) : alpha('#667eea', 0.1),
          border: `1px solid ${color === 'error' ? alpha('#f44336', 0.3) : alpha('#667eea', 0.3)}`,
          borderRadius: 2,
          width: 36,
          height: 36,
          mx: 0.5,
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            bgcolor: color === 'error' ? alpha('#f44336', 0.2) : alpha('#667eea', 0.2),
            transform: 'translateY(-2px)',
            boxShadow: color === 'error' 
              ? '0 4px 12px rgba(244, 67, 54, 0.3)' 
              : '0 4px 12px rgba(102, 126, 234, 0.3)',
          }
        }}
      >
        {icon}
      </IconButton>
    </Tooltip>
  );

  if (!tasks || tasks.length === 0) {
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center" 
        py={8}
        px={4}
      >
        <TaskIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No tasks found
        </Typography>
        <Typography variant="body2" color="text.disabled" textAlign="center">
          Create your first task to get started with your task management journey!
        </Typography>
      </Box>
    );
  }

  return (
    <Table sx={{ minWidth: 650 }}>
      <TableHead>
        <TableRow>
          <TableCell 
            sx={{ 
              fontWeight: 700, 
              fontSize: '0.95rem',
              color: 'text.primary',
              borderBottom: '2px solid',
              borderColor: 'divider',
              bgcolor: alpha('#667eea', 0.05),
              py: 2
            }}
          >
            Task Details
          </TableCell>
          <TableCell 
            sx={{ 
              fontWeight: 700, 
              fontSize: '0.95rem',
              color: 'text.primary',
              borderBottom: '2px solid',
              borderColor: 'divider',
              bgcolor: alpha('#667eea', 0.05),
              py: 2
            }}
          >
            Reporter
          </TableCell>
          <TableCell 
            sx={{ 
              fontWeight: 700, 
              fontSize: '0.95rem',
              color: 'text.primary',
              borderBottom: '2px solid',
              borderColor: 'divider',
              bgcolor: alpha('#667eea', 0.05),
              py: 2
            }}
          >
            Status
          </TableCell>
          <TableCell 
            sx={{ 
              fontWeight: 700, 
              fontSize: '0.95rem',
              color: 'text.primary',
              borderBottom: '2px solid',
              borderColor: 'divider',
              bgcolor: alpha('#667eea', 0.05),
              py: 2
            }}
          >
            Actions
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {tasks.map((task, index) => {
          console.log('Rendering task:', task); // Debug line
          
          return (
            <TableRow 
              key={task.id}
              sx={{
                '&:nth-of-type(odd)': {
                  backgroundColor: alpha('#667eea', 0.02),
                },
                '&:hover': {
                  backgroundColor: alpha('#667eea', 0.08),
                  // Removed the problematic transform scale
                  // Added a subtle box-shadow instead for better visual feedback
                  boxShadow: '0 2px 8px rgba(102, 126, 234, 0.15)',
                },
                // Smooth transition for all hover effects
                transition: 'all 0.3s ease-in-out',
                '& td': {
                  borderBottom: '1px solid',
                  borderColor: alpha('#000', 0.08),
                  py: 2
                }
              }}
            >
              <TableCell>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: 'primary.main',
                      fontSize: '1rem',
                      fontWeight: 600,
                      background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                    }}
                  >
                    {/* Handle both task_name and name fields */}
                    {(task.task_name || task.name) ? (task.task_name || task.name).charAt(0).toUpperCase() : 'T'}
                  </Avatar>
                  <Box>
                    <Typography 
                      variant="subtitle1" 
                      sx={{ 
                        fontWeight: 600, 
                        color: 'text.primary',
                        mb: 0.5 
                      }}
                    >
                      {/* Display task_name if available, fallback to name */}
                      {task.task_name || task.name || 'Untitled Task'}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ color: 'text.secondary' }}
                    >
                      Task ID: #{task.id}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              
              <TableCell>
                <Box display="flex" alignItems="center" gap={1}>
                  <Avatar 
                    sx={{ 
                      width: 32, 
                      height: 32, 
                      bgcolor: 'secondary.main',
                      fontSize: '0.875rem',
                      fontWeight: 600
                    }}
                  >
                    {/* Handle multiple possible reporter field names */}
                    {(task.reporter || task.reporter_name || task.username || 'U').charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {task.reporter || task.reporter_name || task.username || 'Unknown'}
                  </Typography>
                </Box>
              </TableCell>
              
              <TableCell>
                {getStatusChip(task.status)}
              </TableCell>
              
              <TableCell>
                <Box display="flex" alignItems="center">
                  <ActionButton
                    onClick={() => navigate(`/view-task/${task.id}`)}
                    icon={<ViewIcon sx={{ fontSize: 18 }} />}
                    tooltip="View Task"
                  />

                  {/* Check if current user is the task reporter */}
                  {(task.reporter === currentUser || 
                    task.reporter_name === currentUser || 
                    task.username === currentUser ||
                    task.reporter_id === currentUser?.id) && (
                    <>
                      <ActionButton
                        onClick={() => navigate(`/edit-task/${task.id}`)}
                        icon={<EditIcon sx={{ fontSize: 18 }} />}
                        tooltip="Edit Task"
                      />
                      <ActionButton
                        onClick={() => onDelete(task.id)}
                        color="error"
                        icon={<DeleteIcon sx={{ fontSize: 18 }} />}
                        tooltip="Delete Task"
                      />
                    </>
                  )}
                </Box>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}