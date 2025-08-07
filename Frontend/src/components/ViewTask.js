import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, Button
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';

const ViewTask = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/tasks', {
      method: 'GET',
      credentials: 'include',
    })
      .then(res => res.json())
      .then(data => {
        const found = data.find(t => String(t.id) === String(taskId));
        if (found) {
          setTask(found);
        } else {
          setTask(null);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching task:', err);
        setLoading(false);
      });
  }, [taskId]);

  if (loading) return <Typography>Loading...</Typography>;

  if (!task) {
    return (
      <Box p={3} maxWidth={600} mx="auto">
        <Paper elevation={3} sx={{ padding: 3 }}>
          <Typography variant="h6" color="error">
            Task not found.
          </Typography>
          <Button sx={{ mt: 2 }} variant="outlined" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box p={3} maxWidth={600} mx="auto">
      <Paper elevation={3} sx={{ padding: 3 }}>
        <Typography variant="h5" gutterBottom>Task Details</Typography>
        <Typography><strong>Task Name:</strong> {task.name}</Typography>
        <Typography><strong>Description:</strong> {task.description}</Typography>
        <Typography><strong>Reporter:</strong> {task.reporter || 'N/A'}</Typography>

        <Typography mt={2}><strong>Comments:</strong></Typography>
        {task.comments && task.comments.length > 0 ? (
          task.comments.map((comment, idx) => (
            <Typography key={idx} sx={{ ml: 2 }}>
              • {comment.text} 
              {comment.created_at && (
                <span style={{ color: '#666', fontSize: '0.85em' }}> — {new Date(comment.created_at).toLocaleString()}</span>
              )}
            </Typography>
          ))
        ) : (
          <Typography sx={{ ml: 2 }}>No comments.</Typography>
        )}

        <Box mt={2}>
          <Button variant="outlined" onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default ViewTask;
