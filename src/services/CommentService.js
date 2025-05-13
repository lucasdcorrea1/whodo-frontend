import api_comment from 'utils/api_comment';

const CommentService = {
  createComment: async (content) => {
    const response = await api_comment.post('/api/v1/comments', { content });
    return response.data;
  },

  linkCommentToCard: async (commentId, cardId) => {
    const response = await api_comment.post(`/api/v1/comments/${commentId}/cards/${cardId}`);
    return response.data;
  },

  getCardComments: async (cardId) => {
    const response = await api_comment.get(`/api/v1/tasks/${cardId}/comments`);
    return response.data;
  }
};

export default CommentService; 