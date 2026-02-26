import React, { useState } from 'react';
import '../App.css'; 

const RegistrationForm = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    gender: '',
    skills: [],
    address: '',
    state: ''
  });

  // Current date for DOB restriction: 20th Feb 2026
  const todayLimit = "2026-02-20";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    let updatedSkills = [...formData.skills];
    if (checked) updatedSkills.push(value);
    else updatedSkills = updatedSkills.filter((s) => s !== value);
    setFormData({ ...formData, skills: updatedSkills });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const details = `
      Registration Details:
      --------------------
      First Name: ${formData.firstName}
      Last Name: ${formData.lastName}
      DOB: ${formData.dob}
      Gender: ${formData.gender}
      Skills: ${formData.skills.join(', ')}
      Address: ${formData.address}
      State: ${formData.state}
    `;
    alert(details); // Showcase all details in alert
  };

  const handleCancel = () => {
    setFormData({ firstName: '', lastName: '', dob: '', gender: '', skills: [], address: '', state: '' });
  };

  return (
    <div className="form-page-wrapper">
      <div className="form-card">
        <form onSubmit={handleSubmit}>
          
          <div className="form-group">
            <label>First Name</label>
            <textarea name="firstName" value={formData.firstName} onChange={handleChange} rows="1" required />
          </div>

          <div className="form-group">
            <label>Last Name</label>
            <textarea name="lastName" value={formData.lastName} onChange={handleChange} rows="1" required />
          </div>

          <div className="form-group">
            <label>Date of Birth</label>
            {/* The calendar popup tag restricted to today's date */}
            <input 
              type="date" 
              name="dob" 
              max={todayLimit} 
              value={formData.dob} 
              onChange={handleChange} 
              required 
              onClick={(e) => e.target.showPicker?.()} // Ensures popup opens on click in modern browsers
            />
          </div>

          <div className="form-group">
            <label>Gender</label>
            <div className="inline-group">
              <label><input type="radio" name="gender" value="Male" onChange={handleChange} checked={formData.gender === 'Male'} /> Male</label>
              <label><input type="radio" name="gender" value="Female" onChange={handleChange} checked={formData.gender === 'Female'} /> Female</label>
            </div>
          </div>

          <div className="form-group">
            <label>Skills</label>
            <div className="inline-group">
              <label><input type="checkbox" value="React" onChange={handleCheckboxChange} checked={formData.skills.includes('React')} /> React</label>
              <label><input type="checkbox" value="Node.js" onChange={handleCheckboxChange} checked={formData.skills.includes('Node.js')} /> Node.js</label>
              <label><input type="checkbox" value="Python" onChange={handleCheckboxChange} checked={formData.skills.includes('Python')} /> Python</label>
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea name="address" value={formData.address} onChange={handleChange} rows="3" required />
          </div>

          <div className="form-group">
            <label>State</label>
            <select name="state" value={formData.state} onChange={handleChange} required>
              <option value="">--Select State--</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
              <option value="Punjab">Punjab</option>
              <option value="Delhi">Delhi</option>
            </select>
          </div>

          <div className="button-group">
            <button type="submit" className="btn-submit">Submit</button>
            <button type="button" onClick={handleCancel} className="btn-cancel">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegistrationForm;