import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CATEGORIES = ['Study', 'Coding', 'Fitness', 'Rest', 'Personal'];

export default function Timetable({ onNotify }) {
  const [slots, setSlots] = useState([]);
  const [day, setDay] = useState('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Study');
  const [filterCat, setFilterCat] = useState('All');

  async function loadSlots() {
    try {
      const data = await apiRequest('/timetable');
      setSlots(data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadSlots();
  }, []);

  async function handleAddSlot(e) {
    e.preventDefault();
    if (!title.trim()) return;
    if (startTime >= endTime) {
      onNotify('End time must be after start time');
      return;
    }
    try {
      await apiRequest('/timetable', {
        method: 'POST',
        body: JSON.stringify({
          day_of_week: day,
          start_time: startTime,
          end_time: endTime,
          title: title.trim(),
          category
        })
      });
      setTitle('');
      loadSlots();
      onNotify('Slot added');
    } catch (err) {
      onNotify(err.message);
    }
  }

  async function handleDelete(id) {
    await apiRequest(`/timetable/${id}`, { method: 'DELETE' });
    loadSlots();
  }

  const filteredSlots = filterCat === 'All' ? slots : slots.filter((s) => s.category === filterCat);

  return (
    <div className="page-container">
      <div className="page-top-bar">
        <div>
          <h1>Weekly Timetable</h1>
          <p className="muted-text">Add or remove classes and study slots for each day.</p>
        </div>

        <div className="cat-filters">
          {['All', ...CATEGORIES].map((c) => (
            <button
              key={c}
              className={filterCat === c ? 'filter-pill active' : 'filter-pill'}
              onClick={() => setFilterCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleAddSlot} className="card slot-form">
        <select value={day} onChange={(e) => setDay(e.target.value)}>
          {WEEKDAYS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
        <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
        <input
          type="text"
          placeholder="Subject or task name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" className="btn-primary">Add Slot</button>
      </form>

      <div className="week-grid">
        {WEEKDAYS.map((weekday) => {
          const dayItems = filteredSlots
            .filter((s) => s.day_of_week === weekday)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));

          return (
            <div key={weekday} className="card day-col">
              <div className="day-col-head">
                <h3>{weekday}</h3>
                <span className="count-badge">{dayItems.length}</span>
              </div>

              <div className="day-slots">
                {dayItems.length === 0 ? (
                  <p className="empty-slot">No slots</p>
                ) : (
                  dayItems.map((item) => (
                    <div key={item.id} className={`slot-card cat-${item.category.toLowerCase()}`}>
                      <div className="slot-time">{item.start_time} - {item.end_time}</div>
                      <div className="slot-title">{item.title}</div>
                      <div className="slot-foot">
                        <span className="slot-cat">{item.category}</span>
                        <button className="slot-del" onClick={() => handleDelete(item.id)} title="Remove">&times;</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
