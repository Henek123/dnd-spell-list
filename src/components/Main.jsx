import React from 'react'
import Spell from './Spell.jsx';
import './styles/Main.css'
import Filter from './Filter.jsx'
import Loading from './Loading.jsx';
import SavedSpells from './SavedSpells.jsx';
import SearchBar from './SearchBar.jsx';
import {getSpells} from '../api/spells.js'
import { SlidersHorizontal, ChevronDown } from 'lucide-react';

export default function Main(props){
    const [searched, setSearched] = React.useState('');
    const [spellSummaries, setSpellSummaries] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [loadError, setLoadError] = React.useState(null);
    const [spellFilter, setSpellFilter] = React.useState({
        levels: [],
        classes: [],
        schools: []
    });
    const [classSpells, setClassSpells] = React.useState(null);
    const [isClassLoading, setIsClassLoading] = React.useState(false);
    const [classLoadError, setClassLoadError] = React.useState(null);
    const [filtersVisible, setFiltersVisible] = React.useState(true);

    React.useEffect(() => {
        let cancelled = false;

        async function loadSpells() {
            try {
                const spells = await getSpells();
                if (!cancelled) setSpellSummaries(spells);
            } catch (error) {
                if (!cancelled) setLoadError(error);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        }

        loadSpells();

        return () => {
            cancelled = true;
        };
    }, []);

    React.useEffect(() => {
        if (spellFilter.classes.length === 0) {
            setClassSpells(null);
            setClassLoadError(null);
            setIsClassLoading(false);
            return undefined;
        }

        let cancelled = false;
        setClassSpells(null);
        setClassLoadError(null);
        setIsClassLoading(true);

        Promise.all(spellFilter.classes.map(className => getSpells({className})))
            .then(classSpellLists => {
                if (!cancelled) {
                    if (classSpellLists.length === 0) {
                        setClassSpells([]);
                        return;
                    }

                    // Collect spells from ANY selected class (union)
                    const spellsByIndex = new Map();
                    classSpellLists.forEach(spellList => {
                        spellList.forEach(spell => {
                            if (!spellsByIndex.has(spell.index)) {
                                spellsByIndex.set(spell.index, spell);
                            }
                        });
                    });

                    setClassSpells([...spellsByIndex.values()]);
                }
            })
            .catch(error => {
                if (!cancelled) setClassLoadError(error);
            })
            .finally(() => {
                if (!cancelled) setIsClassLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [spellFilter.classes]);

    const availableSpells = spellFilter.classes.length > 0
        ? classSpells || []
        : spellSummaries;
    const visibleSpells = [...availableSpells]
        .filter(spell =>
            (spellFilter.levels.length === 0 || spellFilter.levels.includes(spell.level)) &&
            (spellFilter.schools.length === 0 || (spell.school && spellFilter.schools.includes(spell.school.name))) &&
            spell.name.toLowerCase().includes(searched)
        )
        .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))

    React.useEffect(() => {
        document.body.style.overflow = props.showOverlay ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [props.showOverlay]);

    const list = visibleSpells.map(spell => (
        <Spell
            key={spell.index}
            spellIndex={spell.index}
            nameSpell={spell.name}
            level={spell.level}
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
            <div className='filters-header'>
                <button
                    type='button'
                    className='filter-toggle'
                    aria-expanded={filtersVisible}
                    aria-controls='spell-filters'
                    onClick={() => setFiltersVisible(visible => !visible)}
                >
                    <SlidersHorizontal />
                    Filters
                    <ChevronDown
                        className={`expander-icon ${filtersVisible ? '' : 'is-expanded'}`}
                        aria-hidden='true'
                    />
                </button>
                <p className='filter-count'>
                    {filterCount} Active
                </p>
            </div>
            <aside
                id='spell-filters'
                className='filter-sidebar'
                aria-label='Spell filters'
                hidden={!filtersVisible}
            >
                <Filter handleClick={setSpellFilter} />
            </aside>
            <SearchBar searched={searched} setSearched={setSearched} spellCount={list.length} />
            <section className='spell-list'>
                {(isLoading || isClassLoading) && <Loading />}
                {(loadError || classLoadError) &&
                    <p role='alert'>Couldn’t load spells: {(loadError || classLoadError).message}</p>}
                {!isLoading && !isClassLoading && !loadError && !classLoadError &&
                    (list.length > 0 ? list : <h1 className='no-results'>No Results</h1>)}
            </section>
        </div>
    )
}
