<script>
  import FacebookUpload from './lib/FacebookUpload.svelte';
  import LinkedInUpload from './lib/LinkedInUpload.svelte';
  import AmazonAdsUpload from './lib/AmazonAdsUpload.svelte';
  import AcxiomUpload from './lib/AcxiomUpload.svelte';
  import OracleAdvertisingUpload from './lib/OracleAdvertisingUpload.svelte';
  import Dashboard from './lib/Dashboard.svelte';
  import DeleteData from './lib/DeleteData.svelte';
    import { SubTitle } from 'chart.js';

  const platforms = ['Facebook', 'LinkedIn', 'Amazon Ads', 'Acxiom', 'Oracle Advertising'];
  let selectedPlatform = 'Facebook';
  
  let showImportModal = false;
  let showDeleteModal = false;
</script>

<main>
  <h1>What Does Big Data Have On Us?</h1>
  <p class="subtitle"> I requested my data from some popular platforms to find out
    <br> I am particularly interested in how our data is used for advertising
    <br> You can view some of the public data from the dashboard page, and even contribute your own if you want to
  </p>
  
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

  {#if selectedPlatform === 'Facebook'}
    <div class="panel" style="margin-bottom: 2rem; padding: 2rem;">
      <h2 style="margin-bottom: 1rem;">Review: Exporting Data from Facebook</h2>
      <p style="line-height: 1.6;">
        <a href="https://www.facebook.com/help/212802592074644">How to request your Facebook data</a>
        <br> Ease of Use: 4.5/5 - The instructions given by Facebook are a bit confusing, since clicking the icon
        redirects you to facebook.com. You need to either open facebook.com in another tab, or follow the link 
        to the <a href="https://accountscenter.facebook.com">Accounts Center</a>, skipping steps 1 and 2.
        From the Accounts Center you can also request your data from Instagram and your Meta Account, although the Meta account
        export is not working for me right now. The requests typically take a few hours to complete, and an email is sent
        to the email address your account is linked to. Since my Facebook account is linked to an email I never check, 
        I had to check manually. 
        <br>
        <br> I am particularly interested in how Big Data uses user data for advertising purposes. 
        In this regard, Facebook provides the most generous report out of all the major platforms.
        This information is stored in the ads_information folder. 
        Within this folder, the advertisers_using_your_activity_or_information file was particularly interesting.
        The ad_preferences file is also worth a look, since you can see what Facebook thinks your ad interests are. 
        I found these interests to be either broad or inaccurate, which I suppose is a good thing. 
      </p>
    </div>
  {/if}

  <Dashboard 
    {selectedPlatform} 
    on:import={() => showImportModal = true}
    on:delete={() => showDeleteModal = true}
  />
</main>

{#if showImportModal}
  <div class="modal-backdrop" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); display: flex; justify-content: center; align-items: center; z-index: 1000; backdrop-filter: blur(4px); padding: 2rem;">
    <div style="position: relative; width: 100%; max-width: 800px;">
      <button class="close-modal-btn" on:click={() => showImportModal = false} aria-label="Close modal"></button>
      <div class="modal-content" style="background: var(--bg-color); max-height: 85vh; overflow-y: auto; width: 100%; border-radius: 1rem; padding: 2rem; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
        {#if selectedPlatform === 'Facebook'}
          <FacebookUpload {selectedPlatform} />
        {:else if selectedPlatform === 'LinkedIn'}
          <LinkedInUpload {selectedPlatform} />
        {:else if selectedPlatform === 'Amazon Ads'}
          <AmazonAdsUpload {selectedPlatform} />
        {:else if selectedPlatform === 'Acxiom'}
          <AcxiomUpload {selectedPlatform} />
        {:else if selectedPlatform === 'Oracle Advertising'}
          <OracleAdvertisingUpload {selectedPlatform} />
        {/if}
      </div>
    </div>
  </div>
{/if}

{#if showDeleteModal}
  <div class="modal-backdrop" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); display: flex; justify-content: center; align-items: center; z-index: 1000; backdrop-filter: blur(4px); padding: 2rem;">
    <div style="position: relative; width: 100%; max-width: 500px;">
      <button class="close-modal-btn" on:click={() => showDeleteModal = false} aria-label="Close modal"></button>
      <div class="modal-content" style="background: var(--bg-color); width: 100%; border-radius: 1rem; padding: 2rem; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
        <DeleteData />
      </div>
    </div>
  </div>
{/if}

<style>
  .close-modal-btn {
    position: absolute;
    top: 0;
    right: -3.5rem;
    width: 40px;
    height: 40px;
    padding: 0;
    margin: 0;
    box-sizing: border-box;
    border-radius: 50%;
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.4);
    cursor: pointer;
    z-index: 1001;
    transition: all 0.2s ease;
  }
  .close-modal-btn::before,
  .close-modal-btn::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 16px;
    height: 2px;
    background-color: white;
    transition: background-color 0.2s ease;
  }
  .close-modal-btn::before {
    transform: translate(-50%, -50%) rotate(45deg);
  }
  .close-modal-btn::after {
    transform: translate(-50%, -50%) rotate(-45deg);
  }
  .close-modal-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: white;
    transform: scale(1.05);
  }
</style>


