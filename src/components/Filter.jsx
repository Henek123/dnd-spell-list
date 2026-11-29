import React from 'react'
import './styles/Filter.css'

export default function LevelFilter(props) {
  const [levelFilter, setLevelFilter] = React.useState(new Set());
  const [classFilter, setClassFilter] = React.useState(new Set());
  const [schoolFilter, setSchoolFilter] = React.useState(new Set());
  const {handleClick} = props;

  const levels = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const classes = ['bard', 'cleric', 'druid', 'paladin', 'sorcerer', 'warlock', 'wizard'];
  const unavailablePaladinLevels = new Set(['0', '6', '7', '8', '9']);
  const schoolsOfMagic = ['Abjuration', 'Conjuration', 'Divination', 'Enchantment', 'Evocation', 'Illusion', 'Necromancy', 'Transmutation'];

  React.useEffect(() => {
    handleClick({
      levels: [...levelFilter].map(Number),
      classes: [...classFilter],
      schools: [...schoolFilter]
    });
  }, [levelFilter, classFilter, schoolFilter, handleClick])

  const resetFilters = () => {
    setLevelFilter(new Set());
    setClassFilter(new Set());
    setSchoolFilter(new Set());
  };

  function fillLevelButtons(){
    return levels.map(level => {
      const disabled = classFilter.has('paladin') &&
        unavailablePaladinLevels.has(level);
      const isSelected = levelFilter.has(level);
      return (
        <button
          className={`filter-btn-level ${isSelected ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
          key={level}
          value={level}
          disabled={disabled}
          onClick={() => {
            if (!disabled) {
              setLevelFilter(previous => {
                const next = new Set(previous);
                next.has(level) ? next.delete(level) : next.add(level);
                return next;
              });
            }
          }}
        >
          {level > 0 ? `Level ${level}` : 'Cantrips'}
        </button>
      )
    })
  }

  function fillClassButtons(){
    return classes.map(className => {
      const disabled = className === 'paladin' &&
        [...levelFilter].some(level => unavailablePaladinLevels.has(level));
      const isSelected = classFilter.has(className);

      return (
        <button
          className={`filter-btn ${isSelected ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
          key={className}
          value={className}
          disabled={disabled}
          onClick={() => {
            if (!disabled) {
              setClassFilter(previous => {
                const next = new Set(previous);
                next.has(className) ? next.delete(className) : next.add(className);
                return next;
              });
            }
          }}
        >
          {className.charAt(0).toUpperCase() + className.slice(1)}
        </button>
      )
    })
  }

  function fillSchoolButtons(){
    return schoolsOfMagic.map(school => {
      const isSelected = schoolFilter.has(school);
      return (
        <button
          className={`filter-btn ${isSelected ? 'active' : ''}`}
          key={school}
          value={school}
          onClick={() => {
            setSchoolFilter(previous => {
              const next = new Set(previous);
              next.has(school) ? next.delete(school) : next.add(school);
              return next;
            });
          }}
        >
          {school}
        </button>
      )
    })
  }

  return (
    <div id='filters' className='filters'>
      <div className='header-filters'>
        <h3>Filters:</h3>
        <button className='clear-btn' onClick={resetFilters}>
          Clear
        </button>
      </div>
      <div className='filter-level'>
        <p className='filter-label'>Level:</p>
        <div className='filter-level-buttons'>
          {fillLevelButtons()}
        </div>
      </div>
      <div className='filter-class'>
        <p className='filter-label'>Class:</p>
        <div className='filter-class-buttons'>
          {fillClassButtons()}
        </div>
      </div>
      <div className='filter-school'>
        <p className='filter-label'>School:</p>
        <div className='filter-school-buttons'>
          {fillSchoolButtons()}
        </div>
      </div>
    </div>
  )
}