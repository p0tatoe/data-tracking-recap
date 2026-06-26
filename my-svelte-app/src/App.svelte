<script>
  import FileViewer from './lib/FileViewer.svelte';
  import Dashboard from './lib/Dashboard.svelte';

  const platforms = ['Facebook', 'LinkedIn', 'Amazon Ads', 'Acxiom', 'Oracle Advertising'];
  let selectedPlatform = 'Facebook';
  let currentTab = 'import'; // 'import' | 'dashboards'
</script>

<main>
  <h1>Ads Tracker Data Extractor</h1>
  <p class="subtitle">Extract your ad interests and interactions from your downloaded personal data archives to prepare them for the database.</p>
  
  <div class="platform-selector" style="margin-bottom: 2rem; display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
    {#each platforms as platform}
      <button 
        class="platform-btn {selectedPlatform === platform ? 'active' : ''}"
        on:click={() => selectedPlatform = platform}
        style="padding: 0.5rem 1rem; border-radius: 0.5rem; border: 1px solid var(--accent-color); background: {selectedPlatform === platform ? 'var(--accent-color)' : 'transparent'}; color: {selectedPlatform === platform ? 'var(--bg-color)' : 'var(--text-color)'}; cursor: pointer; transition: all 0.2s;"
      >
        {platform}
      </button>
    {/each}
  </div>

  <div class="tabs">
    <button 
      class={currentTab === 'import' ? 'active' : ''} 
      on:click={() => currentTab = 'import'}>
      Data Import
    </button>
    <button 
      class={currentTab === 'dashboards' ? 'active' : ''} 
      on:click={() => currentTab = 'dashboards'}>
      Dashboards
    </button>
  </div>

  {#if currentTab === 'import'}
    <FileViewer {selectedPlatform} />
  {:else}
    <Dashboard {selectedPlatform} />
  {/if}
</main>

<style>
  .tabs {
    display: flex;
    justify-content: center;
    gap: 1rem;
    margin-bottom: 2rem;
  }
  .tabs button {
    background: transparent;
    color: var(--text-color);
    border: 1px solid var(--panel-border);
  }
  .tabs button.active {
    background: var(--accent-color);
    color: white;
    border-color: var(--accent-color);
  }
</style>
