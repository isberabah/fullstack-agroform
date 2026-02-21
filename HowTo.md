3. Comment utiliser l'Upload dans votre Formulaire
Dans votre composant DemandePage, après la création de la demande :


``const uploadFiles = async (demandeId: string, files: File[]) => {
  for (const file of files) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('demandeId', demandeId)

    const res = await fetch('/api/upload', { method: 'POST', body: formData })
    const { url } = await res.json()

    // Enregistrer l'URL dans la table Document via une autre Server Action
    await saveDocAction({ data: { url, demandeId, nom: file.name } })
  }
}
``

2. Utilisation dans votre composant Frontend
Voici comment déclencher l'upload juste après la création de la demande :
tsx
const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, demandeId: string) => {
  const file = e.target.files?.[0]
  if (!file) return

  const formData = new FormData()
  formData.append('file', file)
  formData.append('demandeId', demandeId)
  formData.append('nom', "Carte de Fellah") // Exemple
  formData.append('categorie', "DSA")

  try {
    const result = await uploadDocument({ data: formData })
    console.log("Fichier sauvegardé localement :", result.url)
  } catch (err) {
    console.error("Erreur upload :", err)
  }
}


Points Importants pour 2026 :
Transactions Prisma : L'utilisation de $transaction est vitale pour garantir que si la création du SuiviEtape échoue, la Demande ne soit pas créée non plus.
Permissions : Le GET filtre automatiquement les dossiers par Wilaya pour les agents DSA, évitant qu'un agent de Tiaret ne voie les dossiers d'Alger.
Sécurité Fichiers : Pensez à ajouter un fichier .gitignore dans public/documents/ pour ne pas envoyer les données personnelles des agriculteurs sur votre dépôt GitHub.
Comment souhaitez-vous structurer la vue de suivi (Timeline) pour l'agriculteur ?