import React from 'react'
import "./styles/Filter.css"

export default function LevelFilter(props) {
  const [levelFilter, setLevelFilter] = React.useState(new Set());
  const [classFilter, setClassFilter] = React.useState(new Set());
  const {handleClick} = props;

  const levels = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const classes = ["bard", "cleric", "druid", "paladin", "sorcerer", "warlock", "wizard"];
  const unavailablePaladinLevels = new Set(["0", "6", "7", "8", "9"]);

  React.useEffect(() => {
    handleClick({
      levels: [...levelFilter].map(Number),
      classes: [...classFilter]
    });
  }, [levelFilter, classFilter, handleClick])

  //resetting filters
  function resetFilters(){
    setLevelFilter(new Set());
    setClassFilter(new Set());
  }
  
  //setting level filter
  function setLevel(event){
    const value = event.target.value;
    setLevelFilter(previous => {
      const next = new Set(previous);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });
  }

  //setting class filter
  function setClass(event){
    const value = event.target.value;
    setClassFilter(previous => {
      const next = new Set(previous);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });
  }

  function fillLevelButtons(){
    return levels.map(level => {
      const disabled = classFilter.has("paladin") &&
        unavailablePaladinLevels.has(level);

      return (
        <span className="filter-btn" key={level}>
          <input
            checked={levelFilter.has(level)}
            type="checkbox"
            id={`level-${level}`} 
            disabled={disabled}
            className={disabled ? "disabled" : levelFilter.has(level) ? "toggled" : undefined}
            value={level} 
            onChange={setLevel}
          />
          <label htmlFor={`level-${level}`}>
            {level > 0 ? `Level ${level}` : "Cantrips"}
          </label>
        </span>
      )
    })
  }

  function fillClassButtons(){
    return classes.map(className => {
      const disabled = className === "paladin" &&
        [...levelFilter].some(level => unavailablePaladinLevels.has(level));

      return (
        <span className="filter-btn" key={className}>
          <input
            checked={classFilter.has(className)}
            type="checkbox"
            id={`class-${className}`} 
            disabled={disabled}
            className={disabled ? "disabled" : classFilter.has(className) ? "toggled" : undefined}
            value={className} 
            onChange={setClass}
          />
          <label htmlFor={`class-${className}`}>
            {className.charAt(0).toUpperCase() + className.slice(1)}
          </label>
        </span>
      )
    })
  }

  return (
    <div id="filters" className="filters">
      <div className="filter-level">
        <p className="filter-label">Level:</p>
          {fillLevelButtons()}
      </div>
      <div className="filter-class">
        <p className="filter-label">Class:</p>
        {fillClassButtons()}
      </div>
      <div className="control-btns">
        <button className="clear-btn" onClick={() => {
          resetFilters()
        }}>
          Clear
        </button>
      </div>
    </div>
  )
}