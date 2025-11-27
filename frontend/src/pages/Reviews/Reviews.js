import React, { useState, useEffect } from 'react';
import { userApi } from '../axios_config';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext/AuthContext';
import "./Reviews.css"; 
import { dateTimeFormatter } from '../../utils/formatters';

const API_URL = "http://localhost:3001";

const ReviewPage = () => {
  const [carsToReview, setCarsToReview] = useState([]);
  const [selectedCar, setSelectedCar] = useState('');
  const [rating, setRating] = useState(1);
  const [comment, setComment] = useState('');
  const [reviews, setReviews] = useState([]);
  const [editingReview, setEditingReview] = useState(null);
  const [newRating, setNewRating] = useState(1);
  const [newComment, setNewComment] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await userApi.get(`${API_URL}/reviews`, { withCredentials: true });
        setReviews(response.data);
      } catch (error) {
        console.error('Error fetching reviews:', error);
      }
    };
    fetchReviews();
  }, []);

  useEffect(() => {
    const fetchCarsToReview = async () => {
      try {
        const response = await userApi.get(`${API_URL}/cars/user_cars`, { withCredentials: true });
        setCarsToReview(response.data);
      } catch (error) {
        console.error('Error fetching eligible cars for review:', error);
      }
    };
    fetchCarsToReview();
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCar || rating < 1 || rating > 5 || !comment.trim()) {
      toast.error('Please fill out all fields correctly.');
      return;
    }
    try {
      await userApi.post(`${API_URL}/reviews`, { car_id: selectedCar, rating, comment }, { withCredentials: true });
      toast.success('Review submitted successfully!');
      setSelectedCar('');
      setRating(1);
      setComment('');
      const response = await userApi.get(`${API_URL}/cars/user_cars`, { withCredentials: true });
      setCarsToReview(response.data);
      const reviewsResponse = await userApi.get(`${API_URL}/reviews`, { withCredentials: true });
      setReviews(reviewsResponse.data);
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review.');
    }
  };

  const handleEdit = (review) => {
    setEditingReview(review.review_id);
    setNewRating(review.rating);
    setNewComment(review.comment);
  };

  const handleUpdate = async () => {
    try {
      await userApi.put(`${API_URL}/reviews/${editingReview}`, { rating: newRating, comment: newComment }, { withCredentials: true });
      toast.success('Review updated successfully!');
      setEditingReview(null);
      setNewRating(1);
      setNewComment('');
      const response = await userApi.get(`${API_URL}/reviews`, { withCredentials: true });
      setReviews(response.data);
    } catch (error) {
      console.error('Error updating review:', error);
      toast.error('Failed to update review');
    }
  };
  const renderStars = (rating) => (
    <>
      <span className="stars">{'★'.repeat(rating)}</span>
      <span className="stars-inactive">{'★'.repeat(5 - rating)}</span>
    </>
  );

  return (
    <div className="reviews-page">
      <div className="form-column">
        <h2>Leave a Review</h2>
        {carsToReview.length === 0 ? (
          <p>You can leave reviews for cars after purchase.</p>
        ) : (
          <div className="form-card">
            <form onSubmit={handleReviewSubmit}>
              <label htmlFor="car-select">Select Car</label>
              <select id="car-select" className="form-input" value={selectedCar || ''} onChange={(e) => setSelectedCar(e.target.value)} required>
                <option value="" disabled>Select a car...</option>
                {carsToReview.map((car) => (
                  <option key={car.car_id} value={car.car_id}>
                    {car.brand_name} {car.model_name} ({car.year})
                  </option>
                ))}
              </select>

              <label htmlFor="rating-input">Rating (1-5)</label>
              <input id="rating-input" type="number" className="form-input" value={rating} onChange={(e) => setRating(Math.min(5, Math.max(1, e.target.value)))} min="1" max="5" required />

              <label htmlFor="comment-textarea">Comment</label>
              <textarea id="comment-textarea" className="form-input" value={comment} onChange={(e) => setComment(e.target.value)} rows="4" required />
              
              <button type="submit" className="btn btn-primary" style={{width: '100%'}}>Submit Review</button>
            </form>
          </div>
        )}
      </div>

      <div className="reviews-column">
        <h3>All Reviews</h3>
        <div className="reviews-list">
          {reviews.map((review) => (
            <div key={review.review_id} className="review-card">
              {editingReview === review.review_id ? (
                <div className="edit-form">
                  <h5>Editing Review for {review.brand_name} {review.model_name}</h5>
                  <label>Rating</label>
                  <input type="number" className="form-input" value={newRating} onChange={(e) => setNewRating(Math.min(5, Math.max(1, e.target.value)))} min="1" max="5" />
                  <label>Comment</label>
                  <textarea className="form-input" value={newComment} onChange={(e) => setNewComment(e.target.value)} rows="3" />
                  <div className="edit-form-actions">
                    <button className="btn btn-secondary" onClick={() => setEditingReview(null)}>Cancel</button>
                    <button className="btn btn-success" onClick={handleUpdate}>Save</button>
                  </div>
                </div>
              ) : (
                <>
                  <img src={`${API_URL}/${review.images[0]?.image_url}`} alt={`${review.brand_name} ${review.model_name}`} className="review-image" />
                  <div className="review-content">
                    <div className="review-header">
                      <h5>{review.brand_name} {review.model_name}</h5>
                      <div className="review-rating">{renderStars(review.rating)}</div>
                    </div>
                    <div className="review-meta">
                      By {review.first_name} on {dateTimeFormatter.format(new Date(review.created_at))}
                    </div>
                    <p className="review-comment">{review.comment}</p>
                    {user?.id === review.user_id && (
                      <div className="review-actions">
                        <button className="btn btn-secondary" onClick={() => handleEdit(review)}>Edit</button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReviewPage;