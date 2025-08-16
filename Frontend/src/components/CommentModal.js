import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  TextField,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Avatar,
  Fade,
  alpha,
  Paper,
  Divider
} from '@mui/material';
import {
  Comment as CommentIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';

const CommentModal = ({ open, onClose, onSave, value }) => {
  const [comment, setComment] = useState(value || '');
  const [charCount, setCharCount] = useState((value || '').length);

  useEffect(() => {
    if (open) {
      setComment(value || '');
      setCharCount((value || '').length);
    }
  }, [open, value]);

  const handleCommentChange = (e) => {
    setComment(e.target.value);
    setCharCount(e.target.value.length);
  };

  const handleSave = () => {
    onSave(comment);
  };

  const maxChars = 1000;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      TransitionComponent={Fade}
      TransitionProps={{
        timeout: 400,
      }}
      PaperProps={{
        sx: {
          borderRadius: 4,
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.15)',
          overflow: 'hidden',
          height: '600px', // Fixed height instead of minHeight
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column', // Ensure proper flex layout
        }
      }}
      BackdropProps={{
        sx: {
          backgroundColor: 'rgba(102, 126, 234, 0.3)',
          backdropFilter: 'blur(8px)',
        }
      }}
    >
      {/* Custom Header */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          p: 3,
          color: 'white',
          flexShrink: 0, // Prevent header from shrinking
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
                width: 48,
                height: 48,
              }}
            >
              <CommentIcon sx={{ color: 'white', fontSize: 24 }} />
            </Avatar>
            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  mb: 0.5,
                  color: 'white',
                }}
              >
                {value ? 'Edit Comment' : 'Add Comment'}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontWeight: 400,
                }}
              >
                Share your thoughts and additional details
              </Typography>
            </Box>
          </Box>

          <IconButton
            onClick={onClose}
            sx={{
              color: 'white',
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                transform: 'scale(1.05)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Content */}
      <DialogContent
        sx={{
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          flex: 1, // Take remaining space
          overflow: 'hidden', // Prevent overflow
        }}
      >
        {/* Comment Input Card */}
        <Paper
          elevation={0}
          sx={{
            border: '2px solid',
            borderColor: comment ? alpha('#4caf50', 0.3) : alpha('#667eea', 0.2),
            borderRadius: 3,
            p: 2,
            background: comment ? alpha('#4caf50', 0.02) : alpha('#f8f9fa', 0.5),
            transition: 'all 0.3s ease-in-out',
            '&:hover': {
              borderColor: comment ? alpha('#4caf50', 0.5) : alpha('#667eea', 0.4),
              boxShadow: `0 8px 32px ${alpha(comment ? '#4caf50' : '#667eea', 0.15)}`,
            },
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0, // Allow shrinking
          }}
        >
          <Box display="flex" alignItems="center" justify="space-between" mb={2}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <CommentIcon sx={{ fontSize: 20, color: comment ? '#4caf50' : '#667eea' }} />
              Comment Details
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: charCount > maxChars * 0.8 ? 'warning.main' : 'text.secondary',
                fontWeight: 500,
              }}
            >
              {charCount}/{maxChars}
            </Typography>
          </Box>

          <TextField
            autoFocus
            fullWidth
            multiline
            rows={8} // Reduced from 12 to 8
            placeholder="Write your comment here... Share any additional details, notes, or thoughts about this task."
            value={comment}
            onChange={handleCommentChange}
            inputProps={{
              maxLength: maxChars,
            }}
            sx={{
              flex: 1,
              '& .MuiOutlinedInput-root': {
                height: '100%',
                borderRadius: 2,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                fontSize: '1rem',
                lineHeight: 1.6,
                '& fieldset': {
                  border: 'none',
                },
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                },
                '&.Mui-focused': {
                  backgroundColor: '#fff',
                  boxShadow: `0 0 0 3px ${alpha(comment ? '#4caf50' : '#667eea', 0.1)}`,
                },
                '& textarea': {
                  height: '100% !important',
                  overflow: 'auto !important',
                  resize: 'none',
                  fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
                },
              },
              '& .MuiInputBase-input::placeholder': {
                color: alpha('#000', 0.5),
                fontStyle: 'italic',
              },
            }}
          />
        </Paper>

        {/* Helper Text */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            px: 1,
            flexShrink: 0, // Prevent shrinking
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: comment ? '#4caf50' : '#ff9800',
            }}
          />
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontStyle: 'italic' }}
          >
            {comment
              ? 'Your comment is ready to be saved.'
              : 'Comments help provide context and additional information for tasks.'}
          </Typography>
        </Box>
      </DialogContent>

      <Divider sx={{ background: alpha('#667eea', 0.1), flexShrink: 0 }} />

      {/* Actions */}
      <DialogActions
        sx={{
          p: 3,
          gap: 2,
          background: alpha('#f8f9fa', 0.5),
          flexShrink: 0, // Prevent actions from shrinking
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          startIcon={<CancelIcon />}
          sx={{
            borderRadius: 3,
            px: 4,
            py: 1.2,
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
          onClick={handleSave}
          variant="contained"
          startIcon={<SaveIcon />}
          disabled={!comment.trim()}
          sx={{
            borderRadius: 3,
            px: 5,
            py: 1.2,
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '1rem',
            background: comment
              ? 'linear-gradient(45deg, #4caf50 30%, #45a049 90%)'
              : 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
            boxShadow: `0 6px 20px ${alpha(comment ? '#4caf50' : '#667eea', 0.4)}`,
            minWidth: 140,
            '&:hover': {
              background: comment
                ? 'linear-gradient(45deg, #45a049 30%, #3d8b40 90%)'
                : 'linear-gradient(45deg, #5a6fd8 30%, #6a4190 90%)',
              transform: 'translateY(-1px)',
              boxShadow: `0 8px 25px ${alpha(comment ? '#4caf50' : '#667eea', 0.5)}`,
            },
            '&:disabled': {
              background: alpha('#667eea', 0.3),
              transform: 'none',
              boxShadow: 'none',
            },
          }}
        >
          {value ? 'Update Comment' : 'Save Comment'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CommentModal;