import React, { useState, useEffect } from 'react';
import { userApi } from '../axios_config';
import './AdminPanel.css'; 
import { toast } from 'sonner';

const API_URL = "http://localhost:3001";

const AdminCars = () => {
  const [brandName, setBrandName] = useState('');
  const [modelName, setModelName] = useState('');
  const [year, setYear] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageDescription, setNewImageDescription] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [isEditImageModalOpen, setIsEditImageModalOpen] = useState(false);
const [editImageUrl, setEditImageUrl] = useState('');
const [editImageDescription, setEditImageDescription] = useState('');
const [editImageIndex, setEditImageIndex] = useState(null);


  useEffect(() => {
    fetchCars();
  }, [isModalOpen]);

  const fetchCars = async () => {
    try {
      const response = await userApi.get(`${API_URL}/cars`, {page: 1, limit: 1000}, { withCredentials: true });
      console.log(response.data)
      setCars(response.data.items);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching cars:', error);
      toast.error('Failed to load cars.');
    }
  };

  const handleCreateCar = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        brand_name: brandName,
        model_name: modelName,
        year: Number(year),
        price: Number(price),
        image_url: imageUrl,
        description: description,
        amount: Number(amount)
      };

      await userApi.post(`${API_URL}/cars`, payload, { withCredentials: true });
      toast.success('Car created successfully!');
      fetchCars();
      setBrandName('');
      setModelName('');
      setYear('');
      setPrice('');
      setImageUrl('');
      setDescription('');
      setAmount('');
    } catch (error) {
      console.error('Error creating car:', error);
      toast.error('Failed to create car.');
    }
  };

  const handleAddCoupon = async (car_id) => {
    console.log('add coupon')
    try{const payload = {
      code: couponCode,
      discount_percentage: discountPercentage,
      expiration_date: new Date(2026, 0, 1).toISOString()
    };
    await userApi.post(`${API_URL}/coupons/${car_id}`, payload, { withCredentials: true });
    console.log(`Coupon "${couponCode}" applied.`);
    toast.success(`Coupon "${couponCode}" applied successfully!`);
  }
  catch (error) {
    console.error('Error applying coupon:', error);
    toast.error('Failed to apply coupon.');
  }
  };

  const handleEditCar = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        car_id: selectedCar.id,
        brand_name: brandName,
        model_name: modelName,
        year: Number(year),
        price: Number(price),
        images: images,
        description: description,
        amount: Number(amount)
      };
      console.log(selectedCar)
      await userApi.put(`${API_URL}/cars/${selectedCar?.car_id}`, payload, { withCredentials: true });
      toast.success('Car updated successfully!');
      fetchCars();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error updating car:', error);
      toast.error('Failed to update car.');
    }
  };

  const handleDeleteCar = async (carId) => {
    try {
      await userApi.delete(`${API_URL}/cars/${carId}`, { withCredentials: true });
      toast.success('Car deleted successfully!');
      fetchCars();
    } catch (error) {
      console.error('Error deleting car:', error);
      toast.error('Failed to delete car.');
    }
  };


  const handleAddImage = async () => {
    if (newImageUrl && newImageDescription) {
      console.log(selectedCar)
      const payload = {
        car_id: selectedCar.car_id,
        image_url: newImageUrl,
        description: newImageDescription
      }
      const resp = await userApi.post(`${API_URL}/cars/image/`, payload, { withCredentials: true });
      setImages([...images, { image_url: `${API_URL}/${newImageUrl}`, description: newImageDescription, image_id: resp.data.id }]);
      setNewImageUrl('');
      setNewImageDescription('');
    } else {
      toast.error('Please provide both an image URL and a description.');
    }
  };

  const handleEditImage = async (e) => {
    e.preventDefault();
  
    const updatedImages = [...images];
    updatedImages[editImageIndex] = {
      ...updatedImages[editImageIndex],
      image_url: `${API_URL}/${editImageUrl}`,
      description: editImageDescription,
      image_id: images[editImageIndex].image_id
    };
    console.log(images[editImageIndex])
    try {
      console.log({
        image_id: images[editImageIndex].image_id,
        image_url: editImageUrl,
        description: editImageDescription,
      });
      const response = await userApi.put(`${API_URL}/cars/image/`, {
        image_id: images[editImageIndex].image_id,
        image_url: editImageUrl,
        description: editImageDescription,
      }, {
        withCredentials: true,
      });
  
      if (response.status === 201) {
        setImages(updatedImages);
        toast.success('Image updated successfully!');
        closeEditImageModal();
      } else {
        toast.error('Failed to update image.');
      }
    } catch (error) {
      console.error('Error editing image:', error);
      toast.error('Failed to update image.');
    }
  };

  const openEditImageModal = (image, index) => {
    setEditImageUrl(image.image_url.split(API_URL + '/')[1]);
    setEditImageDescription(image.description);
    setEditImageIndex(index);
    setIsEditImageModalOpen(true);
  };
  
  const closeEditImageModal = () => {
    setIsEditImageModalOpen(false);
    setEditImageUrl('');
    setEditImageDescription('');
    setEditImageIndex(null);
  };

  const openEditModal = (car) => {
    setSelectedCar(car);
    setBrandName(car.brand_name);
    setModelName(car.model_name);
    setYear(car.year);
    setPrice(car.price);
    setImages(car.images);
    console.log(car.images)
    setImageUrl(car.images[0].image_url.split(API_URL + '/')[1]);
    setAmount(car.amount);
    setDescription(car.images[0].description);
    setIsModalOpen(true);
  };

  const closeEditModal = () => {
    setIsModalOpen(false);
    setSelectedCar(null);
    setBrandName('');
    setModelName('');
    setYear('');
    setPrice('');
    setImageUrl('');
    setDescription('');
    setAmount('');
  };

  if (loading) {
    return <div>Loading cars...</div>;
  }

  return (
    <div className="admin-page">
        <h1>Car Management</h1>
        <div className="admin-cars-layout">
            <div className="create-car-form-card">
                <h3>Create New Car</h3>
                <form onSubmit={handleCreateCar}>
                    {}
                    <div className="form-row">
                        <div className="form-group">
                            <label>Brand Name:</label>
                            <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Model Name:</label>
                            <input type="text" value={modelName} onChange={(e) => setModelName(e.target.value)} required />
                        </div>
                    </div>

                    {}
                    <div className="form-row">
                        <div className="form-group">
                            <label>Year:</label>
                            <input type="number" value={year} onChange={(e) => setYear(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Price:</label>
                            <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
                        </div>
                    </div>
                    
                    <div className="form-group">
                        <label>Image URL:</label>
                        <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Description:</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="3" required></textarea>
                    </div>
                    <div className="form-group">
                        <label>Amount:</label>
                        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Car</button>
                </form>
            </div>
            <div className="cars-list-column">
                <h3>Existing Cars</h3>
                <div className="car-list">
                    {cars.map((car) => (
                        <div className="car-item" key={car.car_id}>
                            <img src={car.images[0]?.image_url} alt={`${car.brand_name} ${car.model_name}`} />
                            <p><strong>{car.brand_name} {car.model_name}</strong> ({car.year})</p>
                            <p>Price: ${Math.floor(car.price)}</p>
                            <p>Discounted: ${Math.floor(car.discounted_price)}</p>
                            <p>Available: {car.amount}</p>
                            <div className="car-item-actions">
                                <button className="btn btn-secondary" onClick={() => openEditModal(car)}>Edit</button>
                                <button className="btn btn-danger" onClick={() => handleDeleteCar(car.car_id)}>Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {}
        {isModalOpen && (
            <div className="admin-modal-overlay">
                <div className="admin-modal-content">
                    <h3>Edit Car #{selectedCar?.car_id}</h3>
                    <form onSubmit={handleEditCar}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Brand Name:</label>
                                <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Model Name:</label>
                                <input type="text" value={modelName} onChange={(e) => setModelName(e.target.value)} required />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Year:</label>
                                <input type="number" value={year} onChange={(e) => setYear(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Price:</label>
                                <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Amount:</label>
                            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label>Images:</label>
                          <ul className="image-list">
                            {images.map((img, index) => (
                              <li key={index}>
                                <img src={img.image_url} alt={img.description} />
                                <span>{img.description}</span>
                                <button type="button" onClick={() => openEditImageModal(img, index)} className="btn btn-secondary" style={{marginLeft: 'auto'}}>Edit</button>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="form-group">
                            <label>Add New Image:</label>
                            <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                                <input type="text" placeholder="Image URL" value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} style={{flex: 1}}/>
                                <input type="text" placeholder="Description" value={newImageDescription} onChange={(e) => setNewImageDescription(e.target.value)} style={{flex: 1}}/>
                                <button type="button" onClick={handleAddImage} className="btn btn-primary">Add</button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Apply Coupon:</label>
                            <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                                <input type="text" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Coupon code"/>
                                <input type="number" value={discountPercentage} max={100} min={0} onChange={(e) => setDiscountPercentage(e.target.value)} placeholder="Discount %" style={{width: '120px'}}/>
                                <button type="button" onClick={() => handleAddCoupon(selectedCar?.car_id)} className="btn btn-primary">Apply</button>
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button type="button" className="btn btn-secondary" onClick={closeEditModal}>Cancel</button>
                            <button type="submit" className="btn btn-success">Save Changes</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
        {isEditImageModalOpen && (
            <div className="admin-modal-overlay">
                <div className="admin-modal-content" style={{maxWidth: '500px'}}>
                    <h3>Edit Image</h3>
                    <form onSubmit={handleEditImage}>
                        <div className="form-group">
                            <label>Image URL:</label>
                            <input type="text" value={editImageUrl} onChange={(e) => setEditImageUrl(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Description:</label>
                            <textarea value={editImageDescription} onChange={(e) => setEditImageDescription(e.target.value)} required></textarea>
                        </div>
                        <div className="modal-actions">
                            <button type="button" className="btn btn-secondary" onClick={closeEditImageModal}>Cancel</button>
                            <button type="submit" className="btn btn-success">Save Changes</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
);
};

export default AdminCars;