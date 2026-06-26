<script>
  import { unlockedPlatforms, platformData } from './store.js';

  export let selectedPlatform;

  $: isUnlocked = $unlockedPlatforms[selectedPlatform];
  $: data = $platformData[selectedPlatform] || { advertisersUsingData: [], advertisersInteractedWith: [], adsInterests: [] };

  $: totalUsing = data.advertisersUsingData.length;
  $: totalInteracted = data.advertisersInteractedWith.length;
  $: totalInterests = data.adsInterests.length;
  
  $: maxCount = Math.max(totalUsing, totalInteracted, totalInterests, 1);
</script>



<div class="panel dashboard-container" style="position: relative; min-height: 400px; overflow: hidden;">
  {#if !isUnlocked}
    <div class="locked-overlay" style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(30, 41, 59, 0.85); display: flex; flex-direction: column; justify-content: center; align-items: center; z-index: 10;">
      <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #94a3b8; margin-bottom: 1rem;">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
      <h2 style="margin-bottom: 0.5rem;">Dashboard Locked</h2>
      <p style="color: #cbd5e1; max-width: 400px; text-align: center;">Please extract and save your {selectedPlatform} data from the Data Import tab to unlock these insights.</p>
    </div>
  {/if}

  <div class="dashboard-content {isUnlocked ? '' : 'blurred'}" style="padding: 1rem;">
    <h2 style="margin-bottom: 2rem; border-bottom: 1px solid var(--panel-border); padding-bottom: 1rem;">{selectedPlatform} Analytics</h2>
    
    <div class="stats-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
      <div class="stat-card" style="background: rgba(255,255,255,0.02); padding: 1.5rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05); text-align: center;">
        <h3 style="font-size: 2.5rem; color: var(--accent-color); margin-bottom: 0.5rem;">{totalUsing}</h3>
        <p style="color: #94a3b8; font-size: 0.9rem;">Advertisers Using Data</p>
      </div>
      <div class="stat-card" style="background: rgba(255,255,255,0.02); padding: 1.5rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05); text-align: center;">
        <h3 style="font-size: 2.5rem; color: var(--accent-color); margin-bottom: 0.5rem;">{totalInteracted}</h3>
        <p style="color: #94a3b8; font-size: 0.9rem;">Interacted Advertisers</p>
      </div>
      <div class="stat-card" style="background: rgba(255,255,255,0.02); padding: 1.5rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05); text-align: center;">
        <h3 style="font-size: 2.5rem; color: var(--accent-color); margin-bottom: 0.5rem;">{totalInterests}</h3>
        <p style="color: #94a3b8; font-size: 0.9rem;">Ad Interests</p>
      </div>
    </div>

    <h3 style="margin-bottom: 1.5rem;">Data Distribution</h3>
    <div class="bar-chart" style="display: flex; flex-direction: column; gap: 1.5rem;">
      
      <div class="bar-row">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="font-size: 0.9rem;">Advertisers Using Data</span>
          <span style="font-weight: 600;">{totalUsing}</span>
        </div>
        <div class="bar-bg" style="width: 100%; height: 12px; background: rgba(255,255,255,0.05); border-radius: 6px; overflow: hidden;">
          <div class="bar-fill" style="height: 100%; width: {totalUsing === 0 ? 0 : (totalUsing / maxCount) * 100}%; background: var(--accent-color); border-radius: 6px; transition: width 1s ease-out;"></div>
        </div>
      </div>

      <div class="bar-row">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="font-size: 0.9rem;">Interacted Advertisers</span>
          <span style="font-weight: 600;">{totalInteracted}</span>
        </div>
        <div class="bar-bg" style="width: 100%; height: 12px; background: rgba(255,255,255,0.05); border-radius: 6px; overflow: hidden;">
          <div class="bar-fill" style="height: 100%; width: {totalInteracted === 0 ? 0 : (totalInteracted / maxCount) * 100}%; background: var(--success); border-radius: 6px; transition: width 1s ease-out;"></div>
        </div>
      </div>

      <div class="bar-row">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="font-size: 0.9rem;">Ad Interests</span>
          <span style="font-weight: 600;">{totalInterests}</span>
        </div>
        <div class="bar-bg" style="width: 100%; height: 12px; background: rgba(255,255,255,0.05); border-radius: 6px; overflow: hidden;">
          <div class="bar-fill" style="height: 100%; width: {totalInterests === 0 ? 0 : (totalInterests / maxCount) * 100}%; background: #f59e0b; border-radius: 6px; transition: width 1s ease-out;"></div>
        </div>
      </div>

    </div>

    {#if totalInterests > 0}
    <div style="margin-top: 3rem;">
      <h3 style="margin-bottom: 1rem;">Sample Ad Interests</h3>
      <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 0.5rem;">
        {#each data.adsInterests.slice(0, 5) as interest}
          <li style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); color: #60a5fa; padding: 0.5rem 1rem; border-radius: 9999px; font-size: 0.9rem;">{interest}</li>
        {/each}
      </ul>
    </div>
    {/if}
  </div>
</div>

<style>
  .blurred {
    filter: blur(8px);
    opacity: 0.4;
    pointer-events: none;
    user-select: none;
  }
</style>
