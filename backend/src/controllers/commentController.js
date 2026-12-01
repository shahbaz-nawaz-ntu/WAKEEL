// backend/src/controllers/commentController.js
import Comment from '../models/Comment.js';
import Case from '../models/Case.js';
import {
  isAssociateRole,
  isCaseAssignedToUser,
  getAssignedCaseIds,
  canUserAccessCaseId,
} from '../utils/caseAccess.js';

// ✅ GET ALL COMMENTS
export const getComments = async (req, res) => {
  try {
    console.log('📋 Fetching comments for user:', req.user?._id);

    let query = {};
    if (isAssociateRole(req.user)) {
      const assignedCaseIds = await getAssignedCaseIds(req.user);
      query = {
        $or: [
          { caseId: { $in: assignedCaseIds } },
          { userId: req.user._id },
        ],
      };
    }

    const comments = await Comment.find(query)
      .sort({ createdAt: -1 });
    
    console.log(`✅ Found ${comments.length} comments`);
    
    res.status(200).json({
      success: true,
      data: comments
    });
  } catch (error) {
    console.error('❌ Error fetching comments:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ✅ GET COMMENTS BY CASE
export const getCommentsByCase = async (req, res) => {
  try {
    const { caseId } = req.params;
    console.log(`📋 Fetching comments for case: ${caseId}`);

    const hasAccess = await canUserAccessCaseId(caseId, req.user);
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const comments = await Comment.find({ caseId })
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      data: comments
    });
  } catch (error) {
    console.error('❌ Error fetching comments by case:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ✅ CREATE COMMENT - FIXED
export const createComment = async (req, res) => {
  try {
    console.log('📝 Creating comment with data:', req.body);
    console.log('👤 User:', req.user);
    
    const { 
      caseId, 
      commentedBy, 
      remarks, 
      requestToClientDepartment, 
      clientDepartments, 
      attachments, 
      status,
      date 
    } = req.body;
    
    if (!caseId) {
      return res.status(400).json({
        success: false,
        error: 'Case ID is required'
      });
    }
    
    // Check if case exists
    const caseExists = await Case.findById(caseId);
    if (!caseExists) {
      return res.status(404).json({
        success: false,
        error: 'Case not found'
      });
    }

    if (isAssociateRole(req.user) && !isCaseAssignedToUser(caseExists, req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    const comment = new Comment({
      caseId,
      commentedBy: commentedBy || req.user?.name || 'Unknown User',
      remarks: remarks || '',
      requestToClientDepartment: requestToClientDepartment || '',
      clientDepartments: clientDepartments || '',
      attachments: attachments || [],
      status: status || 'Pending',
      userId: req.user?._id || null,  // ✅ FIX: req.user available hai toh use karein, nahi toh null
      date: date || new Date()
    });
    
    await comment.save();
    console.log('✅ Comment created:', comment);
    
    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    console.error('❌ Error creating comment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ✅ UPDATE COMMENT
export const updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`📝 Updating comment: ${id}`);
    
    const comment = await Comment.findById(id);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    const hasAccess = await canUserAccessCaseId(comment.caseId, req.user);
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    const { 
      commentedBy, 
      remarks, 
      requestToClientDepartment, 
      clientDepartments, 
      attachments, 
      status,
      date 
    } = req.body;
    
    if (commentedBy) comment.commentedBy = commentedBy;
    if (remarks) comment.remarks = remarks;
    if (requestToClientDepartment) comment.requestToClientDepartment = requestToClientDepartment;
    if (clientDepartments) comment.clientDepartments = clientDepartments;
    if (attachments) comment.attachments = attachments;
    if (status) comment.status = status;
    if (date) comment.date = date;
    
    await comment.save();
    console.log('✅ Comment updated:', comment);
    
    res.status(200).json({
      success: true,
      data: comment
    });
  } catch (error) {
    console.error('❌ Error updating comment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ✅ DELETE COMMENT
export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🗑️ Deleting comment: ${id}`);
    
    const comment = await Comment.findById(id);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    const hasAccess = await canUserAccessCaseId(comment.caseId, req.user);
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    await comment.deleteOne();
    console.log('✅ Comment deleted');
    
    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting comment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};