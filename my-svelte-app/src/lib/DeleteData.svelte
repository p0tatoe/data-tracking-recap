<script>
  import { supabase } from './supabase';
  import { onMount } from 'svelte';

  let deleteCode = "";
  let isDeleting = false;
  let deleteSuccess = false;
  let deleteError = "";

  onMount(() => {
    const userCode = localStorage.getItem('userCode');
    if (userCode) {
      deleteCode = userCode;
    }
  });

  const deleteUserData = async () => {
    if (!deleteCode) {
      deleteError = "Please enter a code to delete your data.";
      return;
    }
    isDeleting = true;
    deleteSuccess = false;
    deleteError = "";

    try {
      const { error } = await supabase.rpc('delete_user_data', {
        p_user_code: deleteCode
      });
      if (error) throw error;
      deleteSuccess = true;
    } catch (err) {
      deleteError = err.message;
    } finally {
      isDeleting = false;
    }
  };
</script>

<div class="panel" style="max-width: 500px; margin: 0 auto; display: flex; flex-direction: column;">
  <h3 style="margin-bottom: 1rem; color: #ef4444;">Delete My Data</h3>
  <p style="margin-bottom: 1rem; color: #94a3b8; font-size: 0.9rem;">
    Enter your anonymous code to permanently delete your data from our database.
  </p>
  <div style="margin-top: auto;">
    <input 
      type="text" 
      bind:value={deleteCode} 
      placeholder="Enter your 6-character code" 
      style="width: 100%; padding: 0.75rem; margin-bottom: 1rem; border-radius: 0.5rem; border: 1px solid var(--panel-border); background: rgba(255,255,255,0.05); color: var(--text-color);"
    />
    <button 
      on:click={deleteUserData} 
      disabled={isDeleting}
      style="width: 100%; background: #ef4444; border-color: #ef4444; color: white;"
    >
      {#if isDeleting}
        Deleting...
      {:else}
        Delete Data
      {/if}
    </button>

    {#if deleteSuccess}
      <p style="color: var(--success, #22c55e); margin-top: 1rem; font-weight: 500; font-size: 0.9rem;">✓ Data deleted successfully.</p>
    {/if}
    {#if deleteError}
      <p style="color: #ef4444; margin-top: 1rem; font-weight: 500; font-size: 0.9rem;">Error: {deleteError}</p>
    {/if}
  </div>
</div>
