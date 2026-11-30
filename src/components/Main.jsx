import React from 'react'
import Spell from './Spell.jsx';
import './styles/Main.css'
import Filter from './Filter.jsx'
import Loading from './Loading.jsx';
import SavedSpells from './SavedSpells.jsx';
import SearchBar from './SearchBar.jsx';
import useSpellLists from '../hooks/useSpellLists';
import { SlidersHorizontal, ChevronRight } from 'lucide-react';

export default function Main(props){
    const [searched, setSearched] = React.useState('');
    const [spellFilter, setSpellFilter] = React.useState({
        levels: [],
        classes: [],
        schools: []
    });
    const [filtersVisible, setFiltersVisible] = React.useState(true);
    const [sortOption, setSortOption] = React.useState('name-asc');
    const {spellSummaries, availableSpells, schoolIndexes, isLoading, error} =
        useSpellLists(spellFilter.classes, spellFilter.schools);

    const updateSpellFilter = React.useCallback(nextFilter => {
        setSpellFilter(previous => {
            const sameClasses = previous.classes.length === nextFilter.classes.length &&
                previous.classes.every((className, index) => className === nextFilter.classes[index]);
            const sameSchools = previous.schools.length === nextFilter.schools.length &&
                previous.schools.every((school, index) => school === nextFilter.schools[index]);

            return {
                ...nextFilter,
                classes: sameClasses ? previous.classes : nextFilter.classes,
                schools: sameSchools ? previous.schools : nextFilter.schools
            };
        });
    }, []);

    const visibleSpells = availableSpells
        .filter(spell =>
            (spellFilter.levels.length === 0 || spellFilter.levels.includes(spell.level)) &&
            (!schoolIndexes || schoolIndexes.has(spell.index)) &&
            spell.name.toLowerCase().includes(searched)
        )
        .sort((a, b) => {
            switch (sortOption) {
                case 'name-asc':
                    return a.name.localeCompare(b.name);
                case 'name-desc':
                    return b.name.localeCompare(a.name);
                case 'level-asc':
                    return a.level - b.level;
                case 'level-desc':
                    return b.level - a.level;
                default:
                    return 0;
            }
        });

    React.useEffect(() => {
        if (!props.showOverlay) return undefined;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [props.showOverlay]);

    const list = visibleSpells.map(spell => (
        <Spell
            key={spell.index}
            spellIndex={spell.index}
            nameSpell={spell.name}
            savedSpells={props.savedSpells}
            addSavedSpell={props.addSavedSpell}
            removeSavedSpell={props.removeSavedSpell}
            preparedSpells={props.preparedSpells}
            addPreparedSpell={props.addPreparedSpell}
            removePreparedSpell={props.removePreparedSpell}
            canEditSavedSpells={props.canEditSavedSpells}
        />
    ));

    const filterCount = spellFilter.classes.length + spellFilter.levels.length + spellFilter.schools.length;

    return(
        <div className={`container${filtersVisible ? '' : ' filters-collapsed'}`}>
            {props.showOverlay && <SavedSpells
                spellList={spellSummaries}
                savedSpells={props.savedSpells}
                removeSavedSpell={props.removeSavedSpell}
                setShowOverlay={props.setShowOverlay}
                preparedSpells={props.preparedSpells}
                addPreparedSpell={props.addPreparedSpell}
                removePreparedSpell={props.removePreparedSpell}
                canEditSavedSpells={props.canEditSavedSpells}
            />}
            <div className='spell-controls'>
                <div className='filters-header'>
                    <button
                        type='button'
                        className='filter-toggle'
                        aria-label={filtersVisible ? 'Hide filters' : 'Show filters'}
                        aria-expanded={filtersVisible}
                        aria-controls='spell-filters'
                        onClick={() => setFiltersVisible(visible => !visible)}
                    >
                        <SlidersHorizontal aria-hidden='true' />
                        <span style={{margin: '0.1rem'}}>Filters</span>
                        <ChevronRight
                            className={`expander-icon ${filtersVisible ? '' : 'is-expanded'}`}
                            aria-hidden='true'
                        />
                    </button>
                    <p className='filter-count'>
                        {filterCount} Active
                    </p>
                </div>
                <SearchBar sortOption={sortOption} setSortOption={setSortOption} setSearched={setSearched} spellCount={list.length} />
            </div>
            <aside
                id='spell-filters'
                className='filter-sidebar'
                aria-label='Spell filters'
                hidden={!filtersVisible}
            >
                <Filter handleClick={updateSpellFilter} />
            </aside>
            <section className='spell-list'>
                {isLoading && <Loading />}
                {error && <p role='alert'>Couldn’t load spells: {error.message}</p>}
                {!isLoading && !error &&
                    (list.length > 0 ? list : <h1 className='no-results'>No Results</h1>)}
            </section>
        </div>
    )
}
