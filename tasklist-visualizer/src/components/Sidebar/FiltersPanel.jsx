import { useTask } from '../../context/TaskContext'
import './Sidebar.css'

export function FiltersPanel() {
  const { hideEndpoints, toggleHideEndpoints, hideTrueBranches, toggleHideTrueBranches, hideFalseBranches, toggleHideFalseBranches } = useTask()

  return (
    <div className="sidebar-section">
      <div className="sidebar-section__header">
        <span className="sidebar-section__title">Filters</span>
      </div>
      <div className="groups-list">
        <label className="filter-checkbox" title="Hides all wire connections leading to the END block">
          <input 
            type="checkbox" 
            checked={hideEndpoints} 
            onChange={toggleHideEndpoints}
            className="filter-checkbox__input"
          />
          <span className="filter-checkbox__label">Hide End Branches</span>
        </label>
        
        <label className="filter-checkbox" title="Hides all ON_TRUE wire connections">
          <input 
            type="checkbox" 
            checked={hideTrueBranches} 
            onChange={toggleHideTrueBranches}
            className="filter-checkbox__input"
          />
          <span className="filter-checkbox__label">Hide True Branches</span>
        </label>

        <label className="filter-checkbox" title="Hides all ON_FALSE wire connections">
          <input 
            type="checkbox" 
            checked={hideFalseBranches} 
            onChange={toggleHideFalseBranches}
            className="filter-checkbox__input"
          />
          <span className="filter-checkbox__label">Hide False Branches</span>
        </label>
      </div>
    </div>
  )
}
