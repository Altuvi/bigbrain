The admin user can easily navigate to either the register or login page using the links at the top left of the screen.
For both register and login pages, if the user does not fill in any field, an appropriate validator prompt would be displayed. Additionally, the button to either register or login will be disabled. These visual cues are dynamically displayed depending on the user's interaction with the forms.

The logout button would always be displayed on the top left of every admin page once they have logged in and would navigate them back to the login page.

Once all fields are filled in and are valid for the login and register pages, they are taken to the admin dashboard page.
The dashboard displays a list of the admin's created games in the form of card containers which are mobile responsive. 
The buttons for editing and starting a game on each game card are of different meaningful colours and thus can be easily be differentiated and understood. This is also the case for editing and deleting questions when the user edits a game.
The user can easily go back to the dasboard or game editor if they go edit a game or question respectively.

For editing game questions, when the user selects a question type, the answers section of the form will dynamically update accordingly. Selecting which answer is correct and deleting answers is done on the right of each answer field. The UI prevents the user to mistakenly have less than 2 or more than 6 answers for every question. Furthermore, the save changes button is disabled whenever an answer field is empty.

When the admin starts a game, a modal pops up displaying the session ID and a link to the session. The user can click on the "copy link" button without needing to input "CTRL + C" on the keyboard. This will trigger an alert notification that the link is copied to clickboard. Additionally, the relevant game card will rerender to display that a game session is running and that the admin has the option to either view or stop the session.

When viewing an active game session, the page acts as a control panel for the admin. The admin can start the game once all the players join and can see the current question on their screen. Once, the game ends the admin has the option to view results or go back to the dashboard.

For players, once they open the shareable session link, a screen to enter their name is displayed. The join button is disabled unless the player inputs their name. Once the player joins, they are shown a lobby screen that informs the player to wait for the host to start the game.

