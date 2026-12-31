import type { LessonData } from './missions'

// ======================================================================
// 📚 Libraries: ready-made code. One lesson before the first Arduino build that needs a library (the servo),
// one before the first ESP32 build. Pictures: components/LibraryScenes.tsx.
// (these texts are read aloud: a changed sentence needs a new recording)
// ======================================================================

export const LIBRARIES_ARDUINO: LessonData = {
  title: 'Libraries: ready-made code',
  slides: [
    {
      title: 'Why borrow code?',
      text: 'You want to show Hello on a small screen. The board must send many tiny signals for every letter. Somebody has already written that code, and you may use it. Ready-made code is called a library.',
      scene: 'libWhy',
      action: {
        prompt: 'Look at the code without a library. Then look at it with a library.',
        hint: 'Tap the button Without, then the button With.',
        done: 'The screen shows the same word. With a library, you write much less code.',
      },
      deeper: 'A library is not magic. The long code still runs inside the board. Another person wrote it and shared it, so you do not have to write it again.',
    },
    {
      title: 'Ask for the library first',
      text: 'The board reads your code from top to bottom. So the library must come first. You ask for it with an include line.',
      scene: 'libInclude',
      formula: '#include <Servo.h>',
      action: {
        prompt: 'Where does the include line go? Tap the right place.',
        hint: 'The board must know the library before it uses it.',
        done: 'Right! The include line goes at the very top. It has no semicolon at the end.',
      },
    },
    {
      title: 'Built in, or install it',
      text: 'Some libraries come with the Arduino. The Servo library is one of them. Others are not there yet, like the library for the screen. You must install those one time.',
      scene: 'libInstall',
      action: {
        prompt: 'Install the library for the screen.',
        hint: 'Find the card with the screen, and tap Install.',
        done: 'Installed! In a mission, you find these cards in the code panel, under Libraries.',
      },
      deeper: 'In the real Arduino program on a computer it works the same way: open the Library Manager, search for the name, and press Install.',
    },
    {
      title: 'Now use it',
      text: 'A servo is a motor that turns to an exact angle. First give your servo a name, like arm. Then say which pin it is on. Now one short line turns it.',
      scene: 'libUse',
      formula: 'arm.write(90);',
      action: {
        prompt: 'Turn the arm to 0 degrees, then to 180 degrees.',
        hint: 'Tap the button 0, then the button 180.',
        done: 'You turned a motor with one line. The library did the hard work.',
      },
    },
  ],
  quiz: [
    {
      question: 'What is a library?',
      options: ['Ready-made code that you can use', 'A part that you connect with wires', 'A place where the board saves pictures'],
      answer: 0,
      explain: 'A library is code that another person wrote and shared.',
    },
    {
      question: 'Where do you write the include line?',
      options: ['At the very top of the code', 'Inside loop', 'After the last line'],
      answer: 0,
      explain: 'The board reads from top to bottom, so the library comes first.',
    },
    {
      question: 'Your code needs a library that is not built in. What do you do first?',
      options: ['Install the library', 'Buy a new board', 'Delete the include line'],
      answer: 0,
      explain: 'You install a library one time. Then your code can use it.',
    },
  ],
}

export const LIBRARIES_ESP32: LessonData = {
  title: 'Libraries for the ESP32',
  slides: [
    {
      title: 'The ESP32 uses libraries too',
      text: 'The ESP32 has WiFi inside. But using WiFi needs thousands of lines of code. The WiFi library has them ready for you.',
      scene: 'wifi',
      formula: '#include <WiFi.h>',
    },
    {
      title: 'Two libraries for the phone',
      text: 'To use a phone, your code needs two libraries. The WiFi library connects the ESP32. The Kids Phone library puts switches and buttons on the phone.',
      scene: 'libPhone',
      action: {
        prompt: 'Add both libraries, and see what each one does.',
        hint: 'Tap the WiFi card and the Kids Phone card.',
        done: 'Now the ESP32 is connected, and the phone shows a switch. Both libraries are built in here.',
      },
      deeper: 'KidsPhone is a helper made by Circuit Kids, and it only works in Circuit Kids. With a real ESP32 on your table, you would use another library for the phone. The WiFi library is the real one.',
    },
    {
      title: 'The right library for the board',
      text: 'Not every library fits every board. The Arduino Uno has no WiFi, so the WiFi library is for the ESP32. The Servo library is for the Uno. For a servo on the ESP32, you install one called ESP32 Servo.',
      scene: 'libMatch',
      action: {
        prompt: 'Which board is each library for? Tap the board.',
        hint: 'Only the ESP32 has WiFi. And one library has the name of its board in it.',
        done: 'All correct! Always check that the library fits your board.',
      },
    },
  ],
  quiz: [
    {
      question: 'What does the WiFi library do?',
      options: ['It connects the ESP32 to the WiFi', 'It charges the phone', 'It makes the LED brighter'],
      answer: 0,
      explain: 'The WiFi library has the ready-made code for connecting.',
    },
    {
      question: 'Your code should show a switch on the phone. Which library makes the switch?',
      options: ['KidsPhone', 'WiFi', 'Servo'],
      answer: 0,
      explain: 'KidsPhone makes the switches and buttons. WiFi only makes the connection.',
    },
    {
      question: 'Why does the WiFi library not work on an Arduino Uno?',
      options: ['The Uno has no WiFi inside', 'The Uno cannot use any library', 'The Uno is too small for a USB cable'],
      answer: 0,
      explain: 'A library is only code. The board must have the WiFi part too.',
    },
  ],
}
