import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CATEGORIES = ['All', 'Study', 'Coding', 'Fitness', 'Rest', 'Personal'];

export default function Timetable({ onNotify }) {
  const [slots, setSlots] = useState([]);
  const [filterCat, setFilterCat] = useState('All');

  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Study');

  const loadSlots = async () => {
    try {
      const data = await apiRequest('/timetable');
      setSlots(data);
    } catch (err) {
      onNotify(err.message);
    }
  };

  useEffect(() => {
    loadSlots();
  }, []);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await apiRequest('/timetable', {
        method: 'POST',
        body: {
          day_of_week: dayOfWeek,
          start_time: startTime,
          end_time: endTime,
          title: title.trim(),
          category,
        },
      });
      setTitle('');
      loadSlots();
      onNotify('Slot added');
    } catch (err) {
      onNotify(err.message);
    }
  };

  const handleDeleteSlot = async (id) => {
    try {
      await apiRequest(`/timetable/${id}`, { method: 'DELETE' });
      loadSlots();
    } catch (err) {
      onNotify(err.message);
    }
  };

  const filteredSlots =
    filterCat === 'All' ? slots : slots.filter((s) => s.category === filterCat);

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h2>Weekly Timetable</h2>
          <p>Add or remove classes and study slots for each day.</p>
        </div>

        <div className="filter-pills">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`filter-pill ${filterCat === c ? 'active' : ''}`}
              onClick={() => setFilterCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="card slot-form-card">
        <form onSubmit={handleAddSlot} className="slot-form-grid">
          <select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)}>
            {WEEK_DAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          <input
            type="text"
            placeholder="Subject or task name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Study">Study</option>
            <option value="Coding">Coding</option>
            <option value="Fitness">Fitness</option>
            <option value="Rest">Rest</option>
            <option value="Personal">Personal</option>
          </select>
          <button type="submit" className="btn btn-primary">
            Add Slot
          </button>
        </form>
      </div>

      <div className="week-grid">
        {WEEK_DAYS.map((day) => {
          const dayItems = filteredSlots
            .filter((s) => s.day_of_week === day)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));

          return (
            <div key={day} className="day-column">
              <div className="day-header">
                <strong>{day.slice(0, 3)}</strong>
                <span className="pill-count">{dayItems.length}</span>
              </div>

              <div className="day-slots">
                {dayItems.map((item) => (
                  <div
                    key={item.id}
                    className={`slot-block cat-${item.category.toLowerCase()}`}
                  >
                    <div className="slot-time">
                      {item.start_time} - {item.end_time}
                    </div>
                    <div className="slot-title">{item.title}</div>
                    <div className="slot-footer">
                      <span className="cat-tag">{item.category}</span>
                      <button
                        className="icon-del"
                        onClick={() => handleDeleteSlot(item.id)}
                        title="Remove slot"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
