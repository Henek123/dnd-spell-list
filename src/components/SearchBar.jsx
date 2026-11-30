import React from 'react'
import './styles/SearchBar.css'
import { Search } from 'lucide-react';

export default function SearchBar(props) {
    const [searchInput, setSearchInput] = React.useState('')
    const sortingId = React.useId();
    function handleChange(event){
        const value = event.target.value;
        setSearchInput(value);
        props.setSearched(value.trim().toLowerCase());
    }
    function clearSearch(){
        setSearchInput('');
        props.setSearched('');
    }
    return (
        <section className='search-section'>
            <div className='search-bar-container'>
                <Search className='search-icon' />
                <input
                    className='search-bar'
                    type='text'
                    name='search bar'
                    placeholder={props.placeholder || 'Search spells by name...'}
                    aria-label={props.searchLabel || 'Search spells'}
                    onChange={handleChange}
                    value={searchInput}
                />
                <button type='button' className='search-clear-btn' aria-label='Clear search' onClick={clearSearch}>×</button>
            </div>
            <div className='search-controls'>
                <p className='spell-count'>
                    {searchInput ? `Found ${props.spellCount} spells` : `Showing ${props.spellCount} spells` }
                </p>
                <span className='sorting'>
                    <label htmlFor={sortingId}>Sort by: </label>
                    <select 
                        name="spell-sorting" 
                        className="spell-sorting" 
                        id={sortingId}
                        value={props.sortOption} 
                        onChange={e => props.setSortOption(e.target.value)}
                        >
                        <option value="name-asc">Name (A-Z)</option>
                        <option value="name-desc">Name (Z-A)</option>
                        <option value="level-asc">Level (Low to High)</option>
                        <option value="level-desc">Level (High to Low)</option>
                    </select>
                </span>
            </div>
        </section>
  )
}