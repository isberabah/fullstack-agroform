import { createServerFn } from '@tanstack/react-start'
import fs from 'node:fs/promises'
import path from 'node:path'

export const deleteFileByUrl = createServerFn({ method: 'POST' })
  .inputValidator((fileUrl: string) => fileUrl) // Validates input is a string
  .handler(async ({ data: fileUrl }) => {
    // Construct the absolute path to the file
    // process.cwd() points to the project root
    const filePath = path.join(process.cwd(), fileUrl)
    console.log(filePath)

    try {
      // Check if file exists before attempting deletion
      await fs.access(filePath)
      await fs.unlink(filePath)

      await fs.rm(filePath) // This will throw if the file was successfully deleted

      return { success: true, message: `File ${fileUrl} deleted.` }
    } catch (error) {
      console.error('File deletion error:', error)
      throw new Error(
        'Could not delete file. It may not exist or permissions are restricted.',
      )
    }
  })
