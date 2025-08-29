
import React, { useState, useEffect } from 'react';
import { CgClose } from 'react-icons/cg';
import { FaStar, FaTools, FaUsers, FaCommentAlt, FaCross, FaPaperPlane } from 'react-icons/fa';
import { FaPen, FaSave, FaListAlt, FaMapMarkerAlt, FaSearch, FaFolderOpen, FaPlus, FaTrashAlt, FaPercentage, FaWindowRestore, FaBell } from 'react-icons/fa';


const Feedback = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupHeading, setPopupHeading] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('Select any Template');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCustomDropdownOpen, setIsCustomDropdownOpen] = useState(false);
  const [customSearch, setCustomSearch] = useState('');
  
  const MY_COLOR = {
    orange: {
      950: '#3f1a2b',
      900: '#7d344e',
      800: '#ae456a',
      700: '#b75779',
      600: '#ce6c8e',
      500: '#d38da5',
      400: '#df9fb5',
      300: '#e5b1c4',
      200: '#eac4d0',
      100: '#efd1dc',
      50: '#f3d8e1',
    }
  }
  const [formData, setFormData] = useState({
    surveyName: '',
    surveyLocation: 'top-left',
    percentageToggle: false,
    percentageInput: '100',
    persistentWidget: false,
    notification: false,
    userTrait: '',
    userTraitInput: '',
    dynamicFilters: [],
    feedbackData: {},
  });
  const [formDataDisplay, setFormDataDisplay] = useState('');
  const cards = [
    { id: 'card1', title: 'Net Promoter Score', img: '/Assets/netPromoterscore.gif', desc: 'Ask your users how likely they are to recommend your product or service.', icon: <FaStar className='text-4xl mb-4' style={{ color: MY_COLOR.orange[800]  }}/> },
    { id: 'card2', title: 'Product Improvements', img: '/Assets/config.gif', desc: 'Gather feedback on design, performance, and usability.', icon: <FaTools className='text-4xl  mb-4' style={{ color: MY_COLOR.orange[800]  }}/> },
    { id: 'card3', title: 'User Needs', img: '/Assets/userneed.gif', desc: 'Ensure your service delivers value and satisfaction.', icon: <FaUsers className='text-4xl  mb-4' style={{ color: MY_COLOR.orange[800]  }}/> },
    { id: 'card4', title: 'Custom Feedback', img: '/Assets/addfeed.gif', desc: 'Get personalized insights from users.', icon: <FaCommentAlt className='text-4xl  mb-4' style={{ color: MY_COLOR.orange[800]  }}/> },
  ];

  const openPopup = (title) => {
    setPopupHeading(`Feedback for ${title}`);
    setIsPopupOpen(true);
  };

  const closePopup = () => {
    setIsPopupOpen(false);
  };

  const handleDropdownSelect = (heading) => {
    setSelectedTemplate(heading);
    setIsDropdownOpen(false);
    setFormData((prev) => ({ ...prev, surveyTemplate: heading }));
  };

  const handleCustomDropdownToggle = () => {
    setIsCustomDropdownOpen(!isCustomDropdownOpen);
  };

  const handleAddFilter = () => {
    setFormData((prev) => ({
      ...prev,
      dynamicFilters: [...prev.dynamicFilters, { userTrait: '', userTraitInput: '' }],
    }));
  };

  const handleRemoveFilter = (index) => {
    setFormData((prev) => ({
      ...prev,
      dynamicFilters: prev.dynamicFilters.filter((_, i) => i !== index),
    }));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFilterChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedFilters = [...prev.dynamicFilters];
      updatedFilters[index] = { ...updatedFilters[index], [field]: value };
      return { ...prev, dynamicFilters: updatedFilters };
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const submissionData = {
      ...formData,
      surveyTemplate: selectedTemplate,
      audience: [
        { userTrait: formData.userTrait, userTraitInput: formData.userTraitInput },
        ...formData.dynamicFilters,
      ],
      feedbackData:
        selectedTemplate === 'Single Feedback'
          ? {
              feedbackheading: formData.ratingFeedbackLabel,
              feedbackTitle: formData.singleFeedbackInput,
            }
          : {
              feedbackheading: formData.ratingFeedbackLabel,
              ratingFeedbackLabel: formData.ratingFeedbackLabel,
              feedbackTitle: formData.ratingFeedbackInput,
              rating: formData.ratingScale,
            },
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/feedback-form`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData),
      });
      const data = await response.json();
      alert(data.message);
      setIsPopupOpen(false);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    const cleanedFormData = Object.fromEntries(
      Object.entries(formData).filter(([_, value]) => value)
    );
    setFormDataDisplay(JSON.stringify(cleanedFormData, null, 2));
  }, [formData]);

  return (
    <div className="flex flex-col items-center min-h-screen bg-gradient-to-br from-purple-50 to-teal-50 font-sans p-4 md:p-6">
      <div className="feedback-header text-center animate-slideIn">
        <h1 className="text-3xl md:text-4xl font-extrabold " style={{ color: MY_COLOR.orange[800]}}>Feedback</h1>
        <p className="text-sm md:text-base text-gray-600 mt-2 max-w-md mx-auto">Collect valuable insights from your users.</p>
      </div>

      <div className="feedCards mt-8 w-full max-w-7xl">
        <div className="cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((card) => (
            <div
              key={card.id}
              className="card flex flex-col border-2  items-center p-6 bg-white rounded-xl shadow-neumorphic hover:shadow-neumorphic-hover transition-all duration-300 transform hover:-translate-y-2 cursor-pointer"
              onClick={() => openPopup(card.title)}
              style={{ borderColor: MY_COLOR.orange[200] ,border: `2px solid ${MY_COLOR.orange[400]}` }}
            >
              {card.icon}
              <h4 className="text-base font-semibold  text-center" style={{ minHeight: '3rem',color: MY_COLOR.orange[800] }}>{card.title}</h4>
              <p className="text-xs text-gray-600 text-justify mt-2">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {isPopupOpen && (
        <div className="feedback-popup fixed inset-0 bg-black/40 bg-opacity-50 flex justify-center items-center z-50 p-4 animate-fadeIn" onClick={closePopup}>
          <div className="feedback-popup-content bg-white p-6 md:p-8 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-neumorphic relative" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-popup absolute top-4 right-4 text-black-500 text-2xl hover:text-red-700 transition-colors"
              onClick={closePopup}
            >
                <CgClose/>
            </button>
            <h2 className="text-xl md:text-2xl font-semibold mb-4" style={{color:MY_COLOR.orange[900]}}>{popupHeading}</h2>
            <hr className="border-gray-200 mb-6" />

            <form id="feedbackForm" onSubmit={handleFormSubmit} className="space-y-6">
               <div className="survayName p-4 md:p-6 border border-gray-200 rounded-xl shadow-inner  bg-rose-50 " >
                <label htmlFor="survayName" className="block text-sm font-semibold text-gray-700 flex items-center">
                  <FaPen className="mr-2 " style={{color:MY_COLOR.orange[800]}}/> Survey Name
                </label>
                <div className="input-button-container flex flex-col sm:flex-row items-center gap-3 mt-2">
                  <input
                    type="text"
                    id="survayName"
                    name="surveyName"
                    value={formData.surveyName}
                    onChange={handleInputChange}
                    className="flex-grow p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm focus:ring-2  focus:border-transparent transition-all"
                    required
                    
                  />
                  <button
                    type="button"
                    className="p-3  text-white text-sm font-semibold rounded-lg  transition-all flex items-center"
                  style={{backgroundColor:MY_COLOR.orange[800],':hover':MY_COLOR.orange[900]}}
                  >
                    <FaSave className="mr-2" /> Save Survey
                  </button>
                </div>
              </div>

              <div className="survayType p-4 md:p-6 border border-gray-200 rounded-xl  shadow-inner bg-rose-50 ">
                <label htmlFor="survayTemplate" className="block text-sm font-semibold text-gray-700 flex items-center">
                  <FaListAlt className="mr-2 " style={{color:MY_COLOR.orange[800]}}/> Survey Type
                </label>
                <div className="switchTemplate flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-2">
                  <div className="dropdown relative w-full sm:w-64">
                    <div
                      className="dropdown-heading p-3 border  bg-teal-50 rounded-lg cursor-pointer  text-sm flex items-center justify-between transition-all"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      style={{ borderColor: MY_COLOR.orange[200] ,border: `1px solid ${MY_COLOR.orange[400]}` }}
                    >
                      {selectedTemplate} <i className="fas fa-chevron-down ml-2"></i>
                    </div>
                    {isDropdownOpen && (
                      <div className="dropdown-content absolute top-12 bg-white border border-gray-200 rounded-lg shadow-neumorphic w-full z-20">
                        <div
                          className="option p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-rose-50 hover:border-rose-500 transition-all"
                          onClick={() => handleDropdownSelect('Single Feedback')}
                          
                        >
                          <div className="tempDemo flex justify-center">
                            <div className="demo flex flex-col p-3 w-56 bg-white border border-gray-200 rounded-lg shadow-sm">
                              <label htmlFor="singleFeedback" className="text-xs">Enter the title</label>
                              <input
                                type="text"
                                id="singleFeedback"
                                className="p-2 border border-gray-300 rounded-lg text-xs"
                              />
                              <button className="text-white border-none p-2 rounded-lg w-20 ml-auto text-xs" style={{backgroundColor:MY_COLOR.orange[800]}}>
                                Submit
                              </button>
                            </div>
                          </div>
                          <h3 className="text-center text-sm mt-2">Single Feedback</h3>
                          <p className="text-center text-xs text-gray-600">Open-ended input box with customizable question</p>
                        </div>
                        <div
                          className="option p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-rose-50 hover:border-rose-500 transition-all"
                          onClick={() => handleDropdownSelect('Rating Scale with Feedback')}
                        >
                          <div className="uniqueTempDemo p-5 relative">
                            <div className="uniqueFeedbackDemo flex flex-col p-3 w-24 bg-white border border-gray-200 rounded-lg shadow-sm absolute z-10">
                              <label className="text-[10px] mt-1">Enter the title</label>
                              <input
                                type="text"
                                className="p-1 border border-gray-300 rounded-lg w-full text-[10px]"
                              />
                              <button className=" text-white border-none p-1 rounded-lg w-12 ml-auto text-[10px] mt-1" style={{backgroundColor:MY_COLOR.orange[800]}}>
                                Submit
                              </button>
                            </div>
                            <div className="uniqueRatingDemo flex flex-col p-3 w-24 bg-white border border-gray-200 rounded-lg shadow-sm absolute z-20 translate-x-10 translate-y-10">
                              <label className="text-[10px] mt-1">Rate (0-10):</label>
                              <div className="ratingScale flex flex-wrap gap-1">
                                {[0, 2, 4, 6, 8, 10].map((num) => (
                                  <React.Fragment key={num}>
                                    <input
                                      type="radio"
                                      id={`rating${num}`}
                                      name="uniqueRating"
                                      value={num}
                                      className="hidden"
                                    />
                                    <label htmlFor={`rating${num}`} className="text-[10px]">
                                      {num}
                                    </label>
                                  </React.Fragment>
                                ))}
                              </div>
                            </div>
                          </div>
                          <h3 className="text-center text-sm mt-28">Rating Scale with Feedback</h3>
                          <p className="text-center text-xs text-gray-600">NPS-style rating scale followed by feedback box</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div
                    className="customSwitchPrebuilt flex items-center gap-2 cursor-pointer  underline hover:bg-teal-100  transition-all p-2 rounded-lg"
                    style={{color:MY_COLOR.orange[800],':hover':{color:MY_COLOR.orange[900]}}}
                    onClick={handleCustomDropdownToggle}
                  >
                    <FaFolderOpen /> Browse Prebuilt Templates
                  </div>
                  {isCustomDropdownOpen && (
                    <div className="customDropdownContent absolute top-12 left-0 sm:left-72 bg-white border border-gray-200 rounded-lg shadow-neumorphic w-full sm:w-80 z-20">
                      <div className="flex items-center p-3 border-b border-gray-200">
                        <FaSearch className="mr-2 text-gray-500" />
                        <input
                          type="text"
                          id="customSearchInput"
                          placeholder="Search..."
                          value={customSearch}
                          onChange={(e) => setCustomSearch(e.target.value)}
                          className="w-full p-2 border-none bg-teal-50 text-sm focus:ring-0"
                        />
                      </div>
                      {[
                        {
                          title: 'Net Promoter Score',
                          img: '/Assets/feedbackperson.gif',
                          desc: 'How likely are you to recommend our business?',
                        },
                        {
                          title: 'Product Improvement',
                          img: '/Assets/product improve.gif',
                          desc: 'Feedback on design and usability.',
                        },
                        { title: 'User Needs', img: '/Assets/userneeds.gif', desc: 'Understand user requirements.' },
                      ]
                        .filter((option) => option.title.toLowerCase().includes(customSearch.toLowerCase()))
                        .map((option) => (
                          <div
                            key={option.title}
                            className="customOption flex gap-4 p-3 border-b border-gray-200 hover:bg-rose-50 hover:border-oramge-500 transition-all"
                          >
                            <img
                              src={option.img}
                              alt="loading"
                              className="w-10 h-10 object-cover mix-blend-multiply"
                            />
                            <div>
                              <h3 className="text-sm font-semibold">{option.title}</h3>
                              <p className="text-xs text-gray-600">{option.desc}</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
                <div className="surveyLocation flex flex-col gap-2 w-full sm:w-48 mt-4">
                  <label htmlFor="slocation" className="text-sm font-semibold flex items-center">
                    <FaMapMarkerAlt className="mr-2 " style={{color:MY_COLOR.orange[800]}}/> Survey Location
                  </label>
                  <select
                    name="surveyLocation"
                    id="slocation"
                    value={formData.surveyLocation}
                    onChange={handleInputChange}
                    className="p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  >
                    <option value="top-left">Top Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="bottom-right">Bottom Right</option>
                  </select>
                </div>
              </div>

              <div className="filterpart flex flex-col md:flex-row justify-between gap-6">
                <div className="filtersubdiv w-full md:w-1/2 p-4 md:p-6 border border-gray-200 bg-rose-50 rounded-xl shadow-inner">
                  <div className="filter-content flex flex-col gap-3">
                    <label htmlFor="userTrait" className="text-sm font-semibold text-gray-700 flex items-center">
                      <FaCommentAlt className="mr-2" /> Target Audience*
                    </label>
                    <select
                      id="userTrait"
                      name="userTrait"
                      value={formData.userTrait}
                      onChange={handleInputChange}
                      className="p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    >
                      <option value="" disabled>
                        Select a user trait
                      </option>
                      <option value="trait1">User Trait 1</option>
                      <option value="trait2">User Trait 2</option>
                      <option value="trait3">User Trait 3</option>
                    </select>
                    <input
                      type="text"
                      id="userTraitInput"
                      name="userTraitInput"
                      value={formData.userTraitInput}
                      onChange={handleInputChange}
                      placeholder="Enter a user trait"
                      className="p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    />
                    <div className="dynamic-filters">
                      {formData.dynamicFilters.map((filter, index) => (
                        <div key={index} className="dynamic-filter flex items-center gap-3 mt-3">
                          <select
                            value={filter.userTrait}
                            onChange={(e) => handleFilterChange(index, 'userTrait', e.target.value)}
                            className="p-2 border border-gray-300 rounded-lg bg-teal-50 text-xs focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                          >
                            <option value="" disabled>
                              Select a user trait
                            </option>
                            <option value="trait1">User Trait 1</option>
                            <option value="trait2">User Trait 2</option>
                            <option value="trait3">User Trait 3</option>
                          </select>
                          <input
                            type="text"
                            value={filter.userTraitInput}
                            onChange={(e) => handleFilterChange(index, 'userTraitInput', e.target.value)}
                            placeholder="Enter a user trait"
                            className="p-2 border border-gray-300 rounded-lg bg-teal-50 text-xs focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                          />
                          <button
                            className="cancel-icon text-red-500 hover:text-red-700 transition-colors"
                            onClick={() => handleRemoveFilter(index)}
                          >
                            <FaTrashAlt />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleAddFilter}
                      className="addFilterbtn  p-3 rounded-lg w-32 text-sm  transition-all flex items-center"
                      style={{color:MY_COLOR.orange[800],':hover':{backgroundColor:MY_COLOR.orange[300]}}}
                    >
                      <FaPlus className="mr-2" /> Add Filter
                    </button>
                  </div>
                </div>
                <div className="filtersubdiv w-full md:w-1/2 p-4 md:p-6 border border-gray-200 bg-rose-50 rounded-xl shadow-inner">
                  <div className="filter-content flex flex-col gap-3">
                    <label htmlFor="percentageToggle" className="text-sm font-semibold text-gray-700 flex items-center">
                      <FaPercentage className="mr-2 " style={{color:MY_COLOR.orange[800]}}/> Target Percentage
                    </label>
                    <div className="toggle-container flex items-center gap-3">
                      <label className="switch relative inline-block w-12 h-6">
                        <input
                          type="checkbox"
                          name="percentageToggle"
                          checked={formData.percentageToggle}
                          onChange={handleInputChange}
                          className="opacity-0 w-0 h-0"
                        />
                        <span
                          className={`slider absolute inset-0 bg-gray-300 rounded-full transition ${
                            formData.percentageToggle ? "bg-rose-600": ''
                          }`}
                        >
                          <span
                            className={`absolute left-1 bottom-1 bg-white w-4 h-4 rounded-full transition ${
                              formData.percentageToggle ? 'translate-x-6' : ''
                            }`}
                          ></span>
                        </span>
                      </label>
                      <span className="text-xs">
                        {formData.percentageToggle ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                    <div className="percentage-input-container flex items-center text-xs">
                      <input
                        type="number"
                        name="percentageInput"
                        id="percentageInput"
                        value={formData.percentageInput}
                        onChange={handleInputChange}
                        className={`p-2 w-20 text-right border border-gray-300 rounded-lg bg-teal-50 ${
                          formData.percentageToggle ? 'block' : 'hidden'
                        }`}
                      />
                      <span className={`ml-2 ${formData.percentageToggle ? 'block' : 'hidden'}`}>
                        %
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mainform p-4 md:p-6">
                {selectedTemplate === 'Single Feedback' && (
                  <div className="singleFeedbackContainer p-4 md:p-6 border border-gray-200 bg-rose-50 rounded-xl shadow-inner">
                    <div className="styledSingleFeedback flex flex-col gap-4">
                      <input
                        type="text"
                        name="ratingFeedbackLabel"
                        value={formData.ratingFeedbackLabel || 'Enter your feedback title:'}
                        onChange={handleInputChange}
                        placeholder="Enter feedback title"
                        className="w-full p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm focus:ring-2 focus:ring-rose-500 focus:border-transparent shadow-sm"
                      />
                      <textarea
                        name="singleFeedbackInput"
                        value={formData.singleFeedbackInput || ''}
                        onChange={handleInputChange}
                        placeholder="Enter additional feedback"
                        className="w-full p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm h-32 resize-none focus:ring-2 focus:ring-rose-500 focus:border-transparent shadow-sm"
                      ></textarea>
                      <button
                        type="submit"
                        className=" text-white border-none p-3 rounded-lg w-32 ml-auto text-sm  transition-all flex items-center justify-center"
                     style={{backgroundColor:MY_COLOR.orange[800],':hover':{backgroundColor:MY_COLOR.orange[900]}}}
                     >
                        <FaPaperPlane className="mr-2" /> Submit
                      </button>
                    </div>
                  </div>
                )}
                {selectedTemplate === 'Rating Scale with Feedback' && (
                  <div className="ratingFeedbackContainer p-4 md:p-6 border border-gray-200 bg-rose-50 rounded-xl shadow-inner">
                    <div className="styledRatingFeedback flex flex-col gap-4">
                      <input
                        type="text"
                        name="ratingFeedbackLabel"
                        value={formData.ratingFeedbackLabel || 'Enter your feedback title:'}
                        onChange={handleInputChange}
                        placeholder="Enter feedback title"
                        className="w-full p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm focus:ring-2 focus:ring-rose-500 focus:border-transparent shadow-sm"
                      />
                      <input
                        type="text"
                        name="ratingFeedbackInput"
                        value={formData.ratingFeedbackInput || ''}
                        onChange={handleInputChange}
                        placeholder="Enter feedback"
                        className="w-full p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm focus:ring-2 focus:ring-rose-500 focus:border-transparent shadow-sm"
                      />
                      <div className="ratingScaleWrapper flex flex-col gap-3 text-sm">
                        <input
                          type="text"
                          name="ratingFeedbackRatingLabel"
                          value={formData.ratingFeedbackRatingLabel || 'Rate (1-10):'}
                          onChange={handleInputChange}
                          placeholder="Enter Rating Label"
                          className="w-full p-3 border border-gray-300 rounded-lg bg-teal-50 text-sm focus:ring-2 focus:ring-rose-500 focus:border-transparent shadow-sm"
                        />
                        <div className="ratingScaleBoxes flex flex-wrap gap-2">
                          {[...Array(10).keys()].map((i) => (
                            <div
                              key={i + 1}
                              className="ratingItem flex flex-col items-center justify-center w-10 h-10 border  rounded-lg relative hover:bg-rose-100  transition-all"
                            style={{border:`1px solid ${MY_COLOR.orange[800]}` ,':hover':{backgroundColor:MY_COLOR.orange[600]}}}
                            >
                              <input
                                type="radio"
                                id={`rating${i + 1}`}
                                name="ratingScale"
                                value={i + 1}
                                onChange={handleInputChange}
                                className="absolute opacity-0 w-full h-full cursor-pointer"
                              />
                              <label
                                htmlFor={`rating${i + 1}`}
                                className={`font-semibold text-rose-800 ${
                                  formData.ratingScale === String(i + 1)
                                    ? 'bg-rose-800 text-white rounded-lg p-2 w-full h-full flex items-center justify-center'
                                    : ''
                                }`}
                              >
                                {i + 1}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="bg-rose-900 text-white border-none p-3 rounded-lg w-32 ml-auto text-sm hover:bg-rose-950 transition-all flex items-center justify-center"
                      >
                        <FaPaperPlane className="mr-2" /> Submit
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <hr className="border-gray-200 w-full mx-auto" />
              <div id="formDataInUrl" className="m-4 text-xs text-gray-600">
                <pre>{formDataDisplay}</pre>
              </div>
              <hr className="border-gray-200 w-full mx-auto" />

              <div className="bottompart1 p-4 md:p-6 flex flex-col gap-4">
                <label
                  htmlFor="persistentWidgetSwitch1"
                  className="text-sm font-semibold text-gray-700 flex items-center"
                >
                  <FaWindowRestore className="mr-2 text-rose-800" /> Persistent Widget
                </label>
                <div className="persistentWidgetToggle flex items-center gap-4">
                  <label className="switch relative inline-block w-12 h-6">
                    <input
                      type="checkbox"
                      id="persistentWidgetSwitch1"
                      name="persistentWidget"
                      checked={formData.persistentWidget}
                      onChange={handleInputChange}
                      className="opacity-0 w-0 h-0"
                    />
                    <span
                      className={`slider absolute inset-0 bg-gray-300 rounded-full transition ${
                        formData.persistentWidget ? 'bg-rose-900' : ''
                      }`}
                    >
                      <span
                        className={`absolute left-1 bottom-1 bg-white w-4 h-4 rounded-full transition ${
                          formData.persistentWidget ? 'translate-x-6' : ''
                        }`}
                      ></span>
                    </span>
                  </label>
                  <span
                    className={`text-xs ${
                      formData.persistentWidget ? 'text-rose-900' : 'text-gray-600'
                    }`}
                  >
                    {formData.persistentWidget ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>

              <hr className="border-gray-200 w-full mx-auto" />
              <div className="bottompart2 p-4 md:p-6 flex flex-col gap-4">
                <label
                  htmlFor="persistentWidgetSwitch2"
                  className="text-sm font-semibold text-gray-700 flex items-center"
                >
                  <FaBell className="mr-2 text-rose-900" /> Notification
                </label>
                <div className="persistentWidgetToggle flex items-center gap-4">
                  <label className="switch relative inline-block w-12 h-6">
                    <input
                      type="checkbox"
                      id="persistentWidgetSwitch2"
                      name="notification"
                      checked={formData.notification}
                      onChange={handleInputChange}
                      className="opacity-0 w-0 h-0"
                    />
                    <span
                      className={`slider absolute inset-0 bg-gray-300 rounded-full transition ${
                        formData.notification ? 'bg-rose-900' : ''
                      }`}
                    >
                      <span
                        className={`absolute left-1 bottom-1 bg-white w-4 h-4 rounded-full transition ${
                          formData.notification ? 'translate-x-6' : ''
                        }`}
                      ></span>
                    </span>
                  </label>
                  <span
                    className={`text-xs ${
                      formData.notification ? 'text-rose-900' : 'text-gray-600'
                    }`}
                  >
                    {formData.notification ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feedback;