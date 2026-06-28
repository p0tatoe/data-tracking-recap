<script>
  import { platformData } from './store.js';
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  export let selectedPlatform;

  $: data = $platformData[selectedPlatform] || { advertisersUsingData: [], advertisersInteractedWith: [], adsInterests: [] };

  $: totalUsing = data.advertisersUsingData.length;
  $: totalInteracted = data.advertisersInteractedWith.length;
  $: totalInterests = data.adsInterests.length;
  
  $: maxCount = Math.max(totalUsing, totalInteracted, totalInterests, 1);
</script>



<div class="panel dashboard-container" style="position: relative; min-height: 400px; overflow: hidden;">

  <div class="dashboard-content" style="padding: 1rem;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 1px solid var(--panel-border); padding-bottom: 1rem;">
      <h2 style="margin: 0;">{selectedPlatform} Analytics</h2>
      <div style="display: flex; gap: 1rem;">
        <button on:click={() => dispatch('import')} style="padding: 0.5rem 1rem; font-size: 0.9rem;">Import Data</button>
        <button on:click={() => dispatch('delete')} style="padding: 0.5rem 1rem; font-size: 0.9rem; background: transparent; border: 1px solid #ef4444; color: #ef4444;">Delete My Data</button>
      </div>
    </div>
    
    <div class="stats-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
      <div class="stat-card" style="background: rgba(255,255,255,0.4); padding: 1.5rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.6); text-align: center;">
        <h3 style="font-size: 2.5rem; color: var(--accent-color); margin-bottom: 0.5rem;">{totalUsing}</h3>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Advertisers Using Data</p>
      </div>
      <div class="stat-card" style="background: rgba(255,255,255,0.4); padding: 1.5rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.6); text-align: center;">
        <h3 style="font-size: 2.5rem; color: var(--accent-color); margin-bottom: 0.5rem;">{totalInteracted}</h3>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Interacted Advertisers</p>
      </div>
      <div class="stat-card" style="background: rgba(255,255,255,0.4); padding: 1.5rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.6); text-align: center;">
        <h3 style="font-size: 2.5rem; color: var(--accent-color); margin-bottom: 0.5rem;">{totalInterests}</h3>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Ad Interests</p>
      </div>
    </div>

    <h3 style="margin-bottom: 1.5rem;">Data Distribution</h3>
    <div class="bar-chart" style="display: flex; flex-direction: column; gap: 1.5rem;">
      
      <div class="bar-row">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="font-size: 0.9rem;">Advertisers Using Data</span>
          <span style="font-weight: 600;">{totalUsing}</span>
        </div>
        <div class="bar-bg" style="width: 100%; height: 12px; background: rgba(255,255,255,0.6); border-radius: 6px; overflow: hidden;">
          <div class="bar-fill" style="height: 100%; width: {totalUsing === 0 ? 0 : (totalUsing / maxCount) * 100}%; background: var(--accent-color); border-radius: 6px; transition: width 1s ease-out;"></div>
        </div>
      </div>

      <div class="bar-row">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="font-size: 0.9rem;">Interacted Advertisers</span>
          <span style="font-weight: 600;">{totalInteracted}</span>
        </div>
        <div class="bar-bg" style="width: 100%; height: 12px; background: rgba(255,255,255,0.6); border-radius: 6px; overflow: hidden;">
          <div class="bar-fill" style="height: 100%; width: {totalInteracted === 0 ? 0 : (totalInteracted / maxCount) * 100}%; background: var(--success); border-radius: 6px; transition: width 1s ease-out;"></div>
        </div>
      </div>

      <div class="bar-row">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="font-size: 0.9rem;">Ad Interests</span>
          <span style="font-weight: 600;">{totalInterests}</span>
        </div>
        <div class="bar-bg" style="width: 100%; height: 12px; background: rgba(255,255,255,0.6); border-radius: 6px; overflow: hidden;">
          <div class="bar-fill" style="height: 100%; width: {totalInterests === 0 ? 0 : (totalInterests / maxCount) * 100}%; background: #f59e0b; border-radius: 6px; transition: width 1s ease-out;"></div>
        </div>
      </div>

    </div>

    {#if totalInterests > 0}
    <div style="margin-top: 3rem;">
      <h3 style="margin-bottom: 1rem;">Sample Ad Interests</h3>
      <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 0.5rem;">
        {#each data.adsInterests.slice(0, 5) as interest}
          <li style="background: rgba(59, 74, 63, 0.1); border: 1px solid rgba(59, 74, 63, 0.2); color: var(--accent-color); padding: 0.5rem 1rem; border-radius: 9999px; font-size: 0.9rem;">{interest}</li>
        {/each}
      </ul>
    </div>
    {/if}
  </div>
</div>


