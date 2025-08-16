import React, { useReducer, useState, useRef } from 'react';
import {
  Plus,
  Save,
  MessageCircle,
  FileText,
  Clipboard,
  Flag,
  ArrowLeft,
  CheckCircle,
  Clock,
  TrendingUp,
  XCircle,
  Paperclip,
  Upload,
  Trash2,
  File,
  Image,
  FileType,
  Loader2,
  X
} from 'lucide-react';

const initialState = {
  taskName: '',
  description: '',
  status: 'TO-DO',
  errors: {}
};

function formReducer(state, action) {
  switch (action.type) {
    case 'UPDATE_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_ERRORS':
      return { ...state, errors: action.errors };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const CreateTask = ({ onNavigateBack, onTaskCreated }) => {
  const [state, dispatch] = useReducer(formReducer, initialState);
  const [comment, setComment] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadingFiles, setUploadingFiles] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const fileInputRef = useRef(null);

  const validate = () => {
    const errors = {};
    if (!state.taskName.trim()) errors.taskName = 'Task Name is required.';
    if (!state.description.trim()) errors.description = 'Description is required.';
    if (!state.status.trim()) errors.status = 'Status is required.';
    return errors;
  };

  const getFileIcon = (filename) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return <FileType className="w-5 h-5 text-red-500" />;
      case 'png':
      case 'jpg':
      case 'jpeg':
        return <Image className="w-5 h-5 text-blue-500" />;
      case 'docx':
        return <File className="w-5 h-5 text-blue-600" />;
      default:
        return <File className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    handleFileAdd(files);
  };

  const handleFileAdd = (files) => {
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    const validFiles = [];
    
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setError(`File type not supported: ${file.name}`);
        continue;
      }
      if (file.size > maxSize) {
        setError(`File too large: ${file.name} (max 10MB)`);
        continue;
      }

      // Check if file already exists
      const exists = selectedFiles.some(existingFile => 
        existingFile.name === file.name && existingFile.size === file.size
      );
      
      if (!exists) {
        validFiles.push({
          id: Date.now() + Math.random(),
          name: file.name,
          size: file.size,
          type: file.type,
          file: file
        });
      }
    }

    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
      setError('');
    }
  };

  // Mock function to simulate API call
  const createTaskAPI = async (taskData) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate success response
    return {
      success: true,
      task: {
        id: Math.random().toString(36).substr(2, 9),
        ...taskData,
        created_at: new Date().toISOString()
      }
    };
  };

  // Mock file upload function
  const uploadFile = async (taskId, fileData) => {
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    console.log(`✅ File uploaded successfully: ${fileData.name}`);
    return { success: true, filename: fileData.name };
  };

  const handleRemoveFile = (fileId) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileAdd(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'SET_ERRORS', errors });
      setSubmitting(false);
      return;
    }

    try {
      // Step 1: Create the task
      console.log('🚀 Creating task...');
      const taskPayload = {
        task_name: state.taskName,
        description: state.description,
        status: state.status,
        comment: comment
      };

      const taskResult = await createTaskAPI(taskPayload);
      const taskId = taskResult.task.id;
      console.log('✅ Task created successfully:', taskResult);

      // Step 2: Upload files (non-blocking for better UX)
      if (selectedFiles.length > 0) {
        console.log(`🔄 Uploading ${selectedFiles.length} files to task ${taskId}...`);
        setUploadingFiles([...selectedFiles]);

        try {
          await Promise.all(selectedFiles.map(file => uploadFile(taskId, file)));
          console.log('✅ All files uploaded successfully');
          setUploadingFiles([]);
        } catch (uploadError) {
          console.error('❌ Some files failed to upload:', uploadError);
          setError('Task created but some files failed to upload.');
          setUploadingFiles([]);
        }
      }

      // Step 3: Show success message
      setShowSuccess(true);
      
      // Step 4: Reset form
      dispatch({ type: 'RESET' });
      setComment('');
      setSelectedFiles([]);
      console.log('🎉 Task creation process completed successfully!');

      // Step 5: Navigate back after showing success
      setTimeout(() => {
        if (onTaskCreated) {
          onTaskCreated(taskResult.task);
        }
        handleNavigateBack();
      }, 1500);

    } catch (err) {
      console.error('❌ Task creation failed:', err);
      setError(err.message || 'Task creation failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNavigateBack = () => {
    if (onNavigateBack) {
      onNavigateBack();
    } else {
      // Improved fallback navigation - try different methods
      try {
        // Method 1: Try to use React Router programmatic navigation if available
        if (window.history && window.history.length > 1) {
          window.history.back();
        } else {
          // Method 2: Try to navigate to a dashboard route
          window.location.href = '/dashboard';
        }
      } catch (navError) {
        console.error('Navigation failed:', navError);
        // Method 3: Final fallback - reload to reset state
        window.location.reload();
      }
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'TO-DO':
        return { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50', description: 'Ready to start' };
      case 'IN-PROGRESS':
        return { icon: TrendingUp, color: 'text-orange-500', bg: 'bg-orange-50', description: 'Currently working' };
      case 'BLOCKED':
        return { icon: XCircle, color: 'text-red-500', bg: 'bg-red-50', description: 'Waiting for dependency' };
      case 'COMPLETED':
        return { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50', description: 'Task finished' };
      default:
        return { icon: Clock, color: 'text-gray-500', bg: 'bg-gray-50', description: '' };
    }
  };

  // Success message display
  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-green-50 border border-green-200 rounded-xl p-8 shadow-lg text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-green-800 mb-2">Task Created Successfully!</h3>
            <p className="text-green-700 mb-4">Your task has been created and files uploaded successfully.</p>
            <div className="flex items-center justify-center space-x-2 text-green-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Returning to dashboard...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error message display
  if (error && !submitting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <XCircle className="h-6 w-6 text-red-500 mr-3" />
                <h3 className="text-lg font-semibold text-red-800">{error}</h3>
              </div>
              <button
                onClick={() => setError('')}
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4">
              <button
                onClick={handleNavigateBack}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Plus className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Create New Task
                </h1>
                <p className="text-gray-600 mt-1">Add a new task to your workflow with attachments</p>
              </div>
            </div>
            <button
              onClick={handleNavigateBack}
              className="w-12 h-12 bg-indigo-50 hover:bg-indigo-100 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-105"
              disabled={submitting}
            >
              <ArrowLeft className="h-5 w-5 text-indigo-600" />
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <div className="p-8 space-y-8">
            
            {/* Task Name - Full Width */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Clipboard className="h-5 w-5 text-indigo-600" />
                <label className="text-lg font-semibold text-gray-900">Task Name</label>
                <span className="text-red-500">*</span>
              </div>
              <input
                type="text"
                value={state.taskName}
                onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'taskName', value: e.target.value })}
                placeholder="Enter a clear, descriptive task name..."
                className={`w-full px-4 py-3 rounded-xl border-2 bg-gray-50/80 transition-all duration-200 focus:outline-none focus:ring-4 ${
                  state.errors.taskName
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-gray-200 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
                disabled={submitting}
              />
              {state.errors.taskName && (
                <p className="text-red-600 text-sm font-medium">{state.errors.taskName}</p>
              )}
              {!state.errors.taskName && (
                <p className="text-gray-500 text-sm">Give your task a clear, descriptive name</p>
              )}
            </div>

            {/* Description - Full Width */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-indigo-600" />
                <label className="text-lg font-semibold text-gray-900">Description</label>
                <span className="text-red-500">*</span>
              </div>
              <textarea
                value={state.description}
                onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'description', value: e.target.value })}
                placeholder="Provide detailed information about what needs to be accomplished..."
                rows={4}
                className={`w-full px-4 py-3 rounded-xl border-2 bg-gray-50/80 transition-all duration-200 focus:outline-none focus:ring-4 resize-none ${
                  state.errors.description
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-gray-200 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
                disabled={submitting}
              />
              {state.errors.description && (
                <p className="text-red-600 text-sm font-medium">{state.errors.description}</p>
              )}
              {!state.errors.description && (
                <p className="text-gray-500 text-sm">Describe what needs to be accomplished</p>
              )}
            </div>

            {/* Status and Attachments Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Status */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Flag className="h-5 w-5 text-indigo-600" />
                  <label className="text-lg font-semibold text-gray-900">Status</label>
                  <span className="text-red-500">*</span>
                </div>
                <div className="relative">
                  <select
                    value={state.status}
                    onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'status', value: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border-2 bg-gray-50/80 appearance-none transition-all duration-200 focus:outline-none focus:ring-4 ${
                      state.errors.status
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                        : 'border-gray-200 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                    disabled={submitting}
                  >
                    {['TO-DO', 'IN-PROGRESS', 'BLOCKED', 'COMPLETED'].map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                {state.errors.status && (
                  <p className="text-red-600 text-sm font-medium">{state.errors.status}</p>
                )}
                {!state.errors.status && (
                  <div className="flex items-center space-x-2">
                    {React.createElement(getStatusInfo(state.status).icon, { 
                      className: `h-4 w-4 ${getStatusInfo(state.status).color}` 
                    })}
                    <p className="text-gray-500 text-sm">{getStatusInfo(state.status).description}</p>
                  </div>
                )}
              </div>

              {/* Attachments */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Paperclip className="h-5 w-5 text-indigo-600" />
                    <label className="text-lg font-semibold text-gray-900">Attachments</label>
                  </div>
                  {selectedFiles.length > 0 && (
                    <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full">
                      {selectedFiles.length} files selected
                    </span>
                  )}
                </div>
                
                <div
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer ${
                    dragOver 
                      ? 'border-indigo-400 bg-indigo-50' 
                      : 'border-gray-300 bg-gray-50/80 hover:border-indigo-400 hover:bg-indigo-50'
                  } ${submitting ? 'pointer-events-none opacity-50' : ''}`}
                  onClick={() => !submitting && fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <Upload className="h-10 w-10 text-indigo-500 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-indigo-600 mb-2">Upload Files</h3>
                  <p className="text-gray-600 text-sm mb-2">Drag & drop files here or click to browse</p>
                  <p className="text-xs text-gray-500">PDF, Images (PNG, JPG), Word Documents (Max 10MB each)</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.png,.jpg,.jpeg,.docx"
                    className="hidden"
                    onChange={handleFileSelect}
                    disabled={submitting}
                  />
                </div>
              </div>
            </div>

            {/* File List */}
            {(selectedFiles.length > 0 || uploadingFiles.length > 0) && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {uploadingFiles.length > 0 ? 'Uploading Files...' : 'Files Ready for Upload'}
                </h3>
                <div className="bg-gray-50/80 rounded-xl border border-gray-200 overflow-hidden">
                  <div className="divide-y divide-gray-200">
                    {uploadingFiles.length > 0 ? (
                      // Show uploading files during submission
                      uploadingFiles.map((file) => (
                        <div key={file.id} className="p-4 flex items-center space-x-4">
                          {getFileIcon(file.name)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Loader2 className="h-4 w-4 text-indigo-500 animate-spin" />
                              <p className="text-xs text-gray-500">Uploading to task...</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      // Show selected files before submission
                      selectedFiles.map((file) => (
                        <div key={file.id} className="p-4 flex items-center space-x-4">
                          {getFileIcon(file.name)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                            <p className="text-xs text-gray-500">{formatFileSize(file.size)} • Ready to upload</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(file.id)}
                            className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded-lg transition-colors"
                            disabled={submitting}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Additional Comments - Full Width */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MessageCircle className="h-5 w-5 text-indigo-600" />
                  <label className="text-lg font-semibold text-gray-900">Additional Comments</label>
                </div>
                {comment && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                    {comment.length} characters
                  </span>
                )}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add any additional comments or notes (Optional)..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50/80 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200 focus:outline-none resize-none"
                disabled={submitting}
              />
              <p className="text-gray-500 text-sm">Optional field for additional context or instructions</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-gray-50/50 border-t border-gray-200 px-8 py-6">
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={handleNavigateBack}
                disabled={submitting}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Back to Dashboard
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                {submitting ? (
                  uploadingFiles.length > 0 ? (
                    <>
                      <Upload className="h-5 w-5" />
                      <span>Uploading Files...</span>
                    </>
                  ) : (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Creating Task...</span>
                    </>
                  )
                ) : (
                  <>
                    <Save className="h-5 w-5" />
                    <span>Create Task</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateTask;