# Local Course Player

A modern, feature-rich video course player for your local files. Built with React and the File System Access API, this application allows you to organize, play, and track progress on your video courses directly from your browser, completely offline.

![Course Player Screenshot](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/video.svg)

## ✨ Key Features

### 📚 Course Library Management
- **Multiple Courses**: Add and manage multiple course folders in a dedicated side panel.
- **Persistence**: Your course list and progress are saved locally.
- **Privacy**: No data is uploaded; everything stays on your machine.

### 🎥 Enhanced Video Player
- **Speed Controls**: Toggle between 1x, 1.25x, 1.5x, 1.75x, and 2x playback speeds. Your preference is saved automatically!
- **Autoplay**: Seamlessly plays the next video in the sequence, even if it's in a different subfolder.
- **Cinematic Mode**: Collapse the sidebars to focus purely on the content.

### 📈 Progress Tracking
- **Auto-Completion**: Videos are marked as "Completed" automatically when they finish.
- **Manual Toggle**: Mark videos as complete/incomplete via the sidebar icons or the "Next" button.
- **Visual Indicators**: Green checkmarks for completed items, yellow clocks for in-progress.

### 🧠 Smart Navigation
- **Sync**: The sidebar automatically expands and scrolls to the currently playing video.
- **Next Button**: A dedicated "Next >" button to mark the current video as done and jump to the next one instantly.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher recommended)

### Installation

1.  **Clone the repository** (or download usage files):
    ```bash
    git clone <your-repo-url>
    cd course-player
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Run the application**:
    ```bash
    npm run dev
    ```

4.  **Open in Browser**:
    Navigate to `http://localhost:5173` (or the URL shown in your terminal).

---

## 📖 Usage Guide

### Adding a Course
1.  Click the **"Select Course Folder"** (or **"Add Course"**) button.
2.  Select the root folder of your video course from your computer.
3.  The course will appear in your **Library** sidebar.

### Playing Videos
- Click any video file in the **Topic List** (middle sidebar) to play it.
- Use the **Speed Controls** in the top-right of the video player to adjust playback rate.

### Managing Progress
- **Next Video**: Click the **"Next >"** button in the player controls to finish the current video and start the next one.
- **Sidebar Toggle**: Click the Checkmark/Clock icon next to any file in the sidebar to toggle its status manually.

### ⚠️ Important Note on Persistence
Due to browser security restrictions, websites cannot retain *permanent* access to your local files after a page reload.

- **What is saved**: Your course list (names), progress, and settings.
- **What is reset**: The direct link to the files on your hard drive.

**Solution**: If you reload the page and see "No items found", simply click the **"Locate Course Folder"** button. Select the same folder again, and your access will be instantly restored with all your progress intact.

---

## 🛠️ Built With

- **[React](https://reactjs.org/)**: UI Library
- **[Vite](https://vitejs.dev/)**: Build Tool
- **[Tailwind CSS](https://tailwindcss.com/)**: Styling
- **[Lucide React](https://lucide.dev/)**: Icons
- **File System Access API**: Local file handling

## 📄 License

This project is open source and available for personal use.
