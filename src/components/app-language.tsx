"use client";

import React, {
  Children, cloneElement, createContext, isValidElement, useContext, useEffect, useMemo, useState,
  type ReactNode
} from "react";
import { ChevronDown, Languages, Moon, Sun } from "lucide-react";

import { tamilUi } from "../lib/tamil-ui";

export type AppLanguage = "si" | "en" | "ta";
export type AppTheme = "light" | "dark";

const LANGUAGE_KEY = "little-paper-language";
const THEME_KEY = "little-paper-theme";

const si: Record<string, string> = {
  Home: "මුල් පිටුව",
  Workspace: "වැඩබිම",
  "Learning studio": "ඉගෙනුම් මැදිරිය",
  "Kids Learning & Worksheet Maker": "ළමා ඉගෙනුම් සහ වැඩ පත්‍ර",
  "Create notebook cover": "පොත් කවරයක් සාදන්න",
  "Your library": "ඔබගේ පුස්තකාලය",
  Production: "මුද්‍රණ කටයුතු",
  Preferences: "මනාප",
  "Create sticker": "ස්ටිකරයක් සාදන්න",
  Templates: "සැකිලි",
  "Recent designs": "මෑත නිර්මාණ",
  "Saved designs": "සුරැකි නිර්මාණ",
  "PNG assets": "PNG රූප",
  "Picture Colouring Library": "වර්ණ පින්තූර පුස්තකාලය",
  "Past Paper Finder": "පසුගිය ප්‍රශ්න පත්‍ර",
  "A4 print studio": "A4 මුද්‍රණ මැදිරිය",
  "Custom Print Studio": "අභිරුචි මුද්‍රණ මැදිරිය",
  Settings: "සැකසුම්",
  Appearance: "පෙනුම",
  "Choose a light or dark workspace theme. Your choice is saved for this bookshop on this device.": "ආලෝක හෝ අඳුරු තේමාවක් තෝරන්න. තේරීම මෙම උපාංගයේ ඔබගේ පොත්හල සඳහා සුරැකේ.",
  Light: "ආලෝක",
  Dark: "අඳුරු",
  "Design and print": "නිර්මාණය සහ මුද්‍රණය",
  "Text fill": "අකුරු පාට",
  "Fill style": "වර්ණ විලාසය",
  Gradient: "වර්ණ මිශ්‍රණය",
  "Start colour": "ආරම්භක පාට",
  "End colour": "අවසාන පාට",
  "Apply colour to all text": "සියලු අකුරුවලට මේ පාට යොදන්න",
  "Create name stickers and notebook covers, or find the sheets you need for school.": "නම සහිත ස්ටිකර්, පොත් කවර සහ පාසලට අවශ්‍ය පත්‍ර එකම තැනකින් සකස් කරගන්න.",
  "Quick access": "ඉක්මන් පිවිසුම්",
  "Popular templates": "ජනප්‍රිය සැකිලි",
  "Your designs will appear here.": "ඔබේ නිර්මාණ මෙහි පෙන්වනු ඇත.",
  "Your bookshop": "ඔබගේ පොත්හල",
  "Everything stays on this device": "සියල්ල මෙම උපාංගයේම සුරැකේ",
  "New design": "නව නිර්මාණය",
  "Create new sticker": "නව ස්ටිකරයක් සාදන්න",
  "Create a sticker": "ස්ටිකරයක් සාදන්න",
  "Create cover label": "පොත් කවර ලේබලයක් සාදන්න",
  "All templates": "සියලු සැකිලි",
  "Browse all": "සියල්ල බලන්න",
  "Save design": "නිර්මාණය සුරකින්න",
  "Save as template": "සැකිල්ලක් ලෙස සුරකින්න",
  "Add field": "විස්තරයක් එක් කරන්න",
  "Print A4 sheet": "A4 පත්‍රය මුද්‍රණය කරන්න",
  "Preview A4 print sheet": "A4 මුද්‍රණ පෙරදසුන",
  "Print this card": "මෙම කාඩ්පත මුද්‍රණය කරන්න",
  "Edit card": "කාඩ්පත සංස්කරණය කරන්න",
  "Search colouring sheets": "වර්ණ පින්තූර සොයන්න",
  "Search...": "සොයන්න...",
  Search: "සොයන්න",
  "Clear search": "සෙවුම මකන්න",
  Preview: "පෙරදසුන",
  Print: "මුද්‍රණය කරන්න",
  Download: "බාගත කරන්න",
  "Save PDF": "PDF සුරකින්න",
  "Export to Computer": "පරිගණකයට අපනයනය කරන්න",
  "No matching colouring sheets": "ගැළපෙන වර්ණ පින්තූර හමු නොවීය",
  "Try a shorter Sinhala or English word, choose another category, or clear the search.": "කෙටි සිංහල හෝ ඉංග්‍රීසි වචනයක් යොදා බලන්න, වෙනත් වර්ගයක් තෝරන්න, නැතිනම් සෙවුම මකා බලන්න.",
  "Clear filters": "පෙරහන් මකන්න",
  "Recent searches": "මෑත සෙවුම්",
  "Recently opened or printed": "මෑතකදී විවෘත කළ හෝ මුද්‍රණයට තෝරාගත්",
  "Clear history": "ඉතිහාසය මකන්න",
  "Colouring sheets": "වර්ණ පින්තූර",
  "Find a picture to colour": "වර්ණ ගැන්වීමට පින්තූරයක් සොයන්න",
  "PICTURE COLOURING LIBRARY": "වර්ණ පින්තූර පුස්තකාලය",
  "Sort": "පිළිවෙළ",
  "Most relevant": "වඩාත් ගැළපෙන",
  "Name": "නම",
  "Loading the PDF library…": "PDF පුස්තකාලය පූරණය වෙමින්…",
  "Reading local PDF files…": "මෙම උපාංගයේ PDF ගොනු කියවමින්…",
  "Could not load local PDFs": "PDF ගොනු පූරණය කළ නොහැක",
  "The colouring sheet folder could not be loaded.": "වර්ණ පින්තූර ෆෝල්ඩරය පූරණය කළ නොහැක.",
  "The colouring sheet catalogue response was invalid.": "වර්ණ පින්තූර නාමාවලියේ දත්ත වලංගු නොවේ.",
  "Preview unavailable": "පෙරදසුන ලබාගත නොහැක",
  "This PDF page could not be previewed.": "මෙම PDF පිටුවේ පෙරදසුන පෙන්විය නොහැක.",
  "Page": "පිටුව",
  "Previous page": "පෙර පිටුව",
  "Next page": "ඊළඟ පිටුව",
  "Close preview": "පෙරදසුන වසන්න",
  "Learning sheets": "අධ්‍යාපනික පත්‍ර",
  Animals: "සතුන්",
  Birds: "කුරුල්ලන්",
  Flowers: "මල්",
  Fruits: "පලතුරු",
  Vehicles: "වාහන",
  "Food & plants": "ආහාර සහ ශාක",
  "Letters & numbers": "අකුරු සහ ඉලක්කම්",
  Sports: "ක්‍රීඩා",
  "Cartoons & characters": "කාටූන් සහ චරිත",
  Nature: "සොබාදහම",
  "People & places": "මිනිසුන් සහ ස්ථාන",
  Other: "වෙනත්",
  All: "සියල්ල",
  "Search by exam, year, subject, medium…": "විභාගය, වර්ෂය, විෂය හෝ මාධ්‍යය අනුව සොයන්න…",
  "Find & Download": "සොයා බාගත කරන්න",
  "Searching Sources": "මූලාශ්‍ර සොයමින්",
  "Paper Found": "ප්‍රශ්න පත්‍රය හමු විය",
  "Downloading PDF": "PDF බාගත කරමින්",
  "Validating PDF": "PDF පරීක්ෂා කරමින්",
  "Saved Locally": "මෙම උපාංගයේ සුරැකුණා",
  "Already Saved": "දැනටමත් සුරැකී ඇත",
  "Manual Download Required": "අතින් බාගත කිරීම අවශ්‍යයි",
  "No Matching Paper Found": "ගැළපෙන ප්‍රශ්න පත්‍රයක් හමු නොවීය",
  "Download Failed": "බාගත කිරීම අසාර්ථකයි",
  "Question Paper": "ප්‍රශ්න පත්‍රය",
  "Marking Scheme": "ලකුණු දීමේ පටිපාටිය",
  Both: "දෙකම",
  Sinhala: "සිංහල",
  English: "ඉංග්‍රීසි",
  Tamil: "දෙමළ",
  "Choose PDF to import": "ආයාත කිරීමට PDF තෝරන්න",
  "Local storage": "දේශීය ගබඩාව",
  "Text input mode": "අකුරු ඇතුළත් කරන ආකාරය",
  "Subject suggestions": "විෂය යෝජනා",
  "Local fonts": "මෙම උපාංගයේ අකුරු",
  "Save subject suggestions": "විෂය යෝජනා සුරකින්න",
  "Add subject": "විෂයක් එක් කරන්න",
  "Cancel": "අවලංගු කරන්න",
  "Save": "සුරකින්න",
  "Delete": "මකන්න",
  "Rename": "නම වෙනස් කරන්න",
  "Duplicate": "පිටපතක් සාදන්න",
  "Delete design": "නිර්මාණය මකන්න",
  "Rename design": "නිර්මාණයේ නම වෙනස් කරන්න",
  "Remove artwork": "රූපය ඉවත් කරන්න",
  "Save template": "සැකිල්ල සුරකින්න",
  "Rename template": "සැකිල්ලේ නම වෙනස් කරන්න",
  "Delete template": "සැකිල්ල මකන්න",
  "Remove subject": "විෂය ඉවත් කරන්න",
  "Rename saved paper": "සුරැකි ප්‍රශ්න පත්‍රයේ නම වෙනස් කරන්න",
  "Delete saved paper": "සුරැකි ප්‍රශ්න පත්‍රය මකන්න",
  "Rename custom design": "අභිරුචි සැලසුමේ නම වෙනස් කරන්න",
  "Delete custom design": "අභිරුචි සැලසුම මකන්න",
  "Clear print order": "මුද්‍රණ ඇණවුම හිස් කරන්න",
  "Give this design a name": "මෙම සැලසුමට නමක් දෙන්න",
  "Name your new template": "නව සැකිල්ලට නමක් දෙන්න",
  "Give this template a name": "මෙම සැකිල්ලට නමක් දෙන්න",
  "Display title": "පෙන්වන නම",
  "Give this custom design a name": "මෙම අභිරුචි සැලසුමට නමක් දෙන්න",
  "Subject display language": "විෂය පෙන්වන භාෂාව",
  "Sinhala + English": "සිංහල + ඉංග්‍රීසි",
  "Sinhala Keyboard": "සිංහල යතුරුපුවරුව",
  "Singlish to Sinhala": "සිංග්ලිෂ් සිට සිංහලට",
  "Text is kept exactly as entered. Sinhala Keyboard mode accepts the characters from your operating-system keyboard or IME without transliteration.": "ඔබ ඇතුළත් කළ අකුරු ඒ අයුරින්ම තබාගනී. සිංහල යතුරුපුවරු ප්‍රකාරය පරිවර්තනයකින් තොරව ඔබගේ මෙහෙයුම් පද්ධතියේ යතුරුපුවරුවෙන් හෝ IME වෙතින් ලැබෙන අකුරු පිළිගනී.",
  "School name · optional": "පාසලේ නම · අත්‍යවශ්‍ය නොවේ",
  "· optional": "· අත්‍යවශ්‍ය නොවේ",
  "e.g. Amaya Perera / අමායා පෙරේරා": "උදා: අමායා පෙරේරා / Amaya Perera",
  "1 සිට 13 දක්වා": "1 සිට 13 දක්වා",
  "Type Singlish · amma → අම්මා as you type": "සිංග්ලිෂ් ටයිප් කරන්න · amma → අම්මා",
  "Add subjects": "විෂයයන් එක් කරන්න",
  "Add subjects / විෂයයන් එකතු කරන්න": "විෂයයන් එක් කරන්න / Add subjects",
  "Each selected subject gets its own sticker; the print sheet cycles through them.": "තෝරාගත් සෑම විෂයකටම වෙනම ස්ටිකරයක් ලැබේ. මුද්‍රණ පත්‍රයේ ඒවා අනුපිළිවෙළින් නැවත යොදනු ලැබේ.",
  "Grade ideas": "ශ්‍රේණිය සඳහා අදහස්",
  "Subject ideas": "විෂය අදහස්",
  "Search subjects": "විෂය සොයන්න",
  "Selected Subjects & Copies": "තෝරාගත් විෂයයන් සහ පිටපත්",
  "Set the number of stickers needed for each subject.": "එක් එක් විෂයට අවශ්‍ය ස්ටිකර් ගණන සකසන්න.",
  "Change each subject quantity independently.": "එක් එක් විෂයේ පිටපත් ගණන වෙන වෙනම වෙනස් කරන්න.",
  "total": "එකතුව",
  "Copies": "පිටපත්",
  "No subject": "විෂයක් තෝරා නැත",
  "Search subjects · Singlish or Sinhala": "විෂය සොයන්න · සිංග්ලිෂ් හෝ සිංහල",
  "No subjects match that search.": "එම සෙවුමට ගැළපෙන විෂයයන් නැත.",
  "Stream or subject combination": "විෂය ධාරාව හෝ විෂය සංයෝජනය",
  "Optional — choose a stream": "අත්‍යවශ්‍ය නොවේ — විෂය ධාරාවක් තෝරන්න",
  "Biological Science": "ජීව විද්‍යා අංශය",
  "Physical Science": "භෞතික විද්‍යා අංශය",
  "Commerce": "වාණිජ අංශය",
  "Arts": "කලා අංශය",
  "Technology": "තාක්ෂණ අංශය",
  "Custom combination": "අභිරුචි සංයෝජනය",
  "The selected subject(s) may not match this grade:": "තෝරාගත් විෂය(යන්) මෙම ශ්‍රේණියට නොගැළපිය හැකිය:",
  "Who’s this for?": "මෙය කා වෙනුවෙන්ද?",
  "Just the name is enough to get started.": "ආරම්භයට නම පමණක් ප්‍රමාණවත්.",
  "Existing templates": "පවතින සැකිලි",
  "Name stickers": "නම සහිත ස්ටිකර්",
  "Cover labels": "පොත් කවර ලේබල්",
  "Find a style": "සැලසුමක් සොයන්න",
  "New Designs collection": "නව සැලසුම් එකතුව",
  "All designs": "සියලු සැලසුම්",
  Professional: "වෘත්තීය",
  "Simple & Minimal": "සරල සහ අවම",
  "Decorative & Creative": "අලංකාර සහ නිර්මාණශීලී",
  "Print-ready template categories": "මුද්‍රණයට සූදානම් සැකිලි වර්ග",
  "Choose from image-led stationery designs or 20 new CSS/SVG-only printable name-tag styles.": "රූප සහිත ලිපිද්‍රව්‍ය සැලසුම් හෝ රූප රහිත නව CSS/SVG නාම ටැග් සැකිලි 20ක් තෝරන්න.",
  "Creative Circle Buddy": "නිර්මාණශීලී වෘත්ත මිතුරා",
  "Creative Circle Boy": "නිර්මාණශීලී වෘත්ත පිරිමි ළමයා",
  "School Walk Buddies": "පාසල් මිතුරු ගමන",
  "Dolphin Study Buddy": "ඩොල්ෆින් පාඩම් මිතුරා",
  "Dolphin Study Splash": "ඩොල්ෆින්ගේ අධ්‍යයන රැල්ල",
  "Sunshine Student": "සූර්ය සිනහව",
  "Sunny Smiles": "හිරු එළියේ සිනහව",
  "Bookish Student": "පොත් කියවන ශිෂ්‍යයා",
  "Little Scholar": "පුංචි දැනුමැත්තා",
  "Turtle Study Buddy": "ඉබ්බා පාඩම් මිතුරා",
  "Turtle’s Study Garden": "ඉබ්බාගේ පාඩම් වත්ත",
  "Panda Study Buddy": "පැන්ඩා පාඩම් මිතුරා",
  "Panda Pals": "පැන්ඩා මිතුරෝ",
  "Kindness Angel": "කරුණාවේ සුරදූතයා",
  "Teddy Friend": "ටෙඩී මිතුරා",
  "Teddy’s Cozy Corner": "ටෙඩීගේ සුවපහසු කොන",
  "School Friends Trio": "පාසල් මිතුරු තිදෙනා",
  "Young Scholar": "පුංචි ශිෂ්‍යයා",
  "Midnight Cat": "මැදියම් රාත්‍රී බළලා",
  "Storybook Girl": "කතන්දර පොතේ දැරිය",
  "Winter Snowpal": "හිම මිතුරා",
  "Your original built-in and saved templates remain available here.": "ඔබගේ මුල්ම සැකිලි සහ සුරැකි සැකිලි මෙහි තවමත් ඇත.",
  "No templates match this collection and search.": "මෙම එකතුවට සහ සෙවුමට ගැළපෙන සැකිලි නැත.",
  "Try a different filter.": "වෙනත් පෙරහනක් තෝරා බලන්න.",
  "Custom Size Sticker": "අභිරුචි ප්‍රමාණයේ ස්ටිකරය",
  "Set the final physical dimensions. The preview keeps the same proportions as your print.": "අවසාන සැබෑ ප්‍රමාණය සකසන්න. පෙරදසුන මුද්‍රණයේ අනුපාතයම පෙන්වයි.",
  "Sticker style": "ස්ටිකර් සැලසුම",
  "Choose a named sticker design below; your custom width and height stay unchanged.": "පහතින් ස්ටිකර් සැලසුමක් තෝරන්න. ඔබ සකස් කළ පළල සහ උස වෙනස් නොවේ.",
  "Optional extra fields": "අමතර විස්තර (අත්‍යවශ්‍ය නොවේ)",
  "Add up to three details such as class, student ID, or school year.": "පන්තිය, ශිෂ්‍ය හැඳුනුම්පත හෝ පාසල් වර්ෂය වැනි විස්තර තුනක් දක්වා එක් කරන්න.",
  "Text styling": "අකුරු සැකසීම",
  "Make every word feel just right": "සෑම වචනයක්ම ලස්සනට සකසන්න",
  "Show on sticker": "ස්ටිකරයේ පෙන්වන්න",
  "Field label": "විස්තර නාමය",
  "Displayed text": "පෙන්වන අකුරු",
  "English font": "ඉංග්‍රීසි අකුරු හැඩය",
  "Sinhala font": "සිංහල අකුරු හැඩය",
  "Font size": "අකුරු ප්‍රමාණය",
  "Line spacing": "පේළි අතර ඉඩ",
  "Text colour": "අකුරු වර්ණය",
  "Weight": "අකුරු ඝනකම",
  "Alignment": "පෙළ පෙළගැස්ම",
  "Normal": "සාමාන්‍ය",
  "Medium weight": "මධ්‍යම ඝනකම",
  "Semibold": "අර්ධ තද",
  "Bold": "තද",
  "Left": "වමට",
  "Centre": "මැදට",
  "Right": "දකුණට",
  "Border & paper": "දාරය සහ පසුබිම",
  "Background": "පසුබිම",
  "Border colour": "දාරයේ වර්ණය",
  "Line style": "රේඛා විලාසය",
  "Corner style": "කෙළවරේ විලාසය",
  "Soft": "මෘදු",
  "Rounded": "වටකුරු",
  "Square": "හතරැස්",
  "Your designs, fonts and artwork live right here on this device.": "ඔබගේ සැලසුම්, අකුරු සහ රූප මෙම උපාංගයේම සුරැකේ.",
  "Sheet setup": "පත්‍ර සැකසුම",
  "Portrait": "සිරස්",
  "Landscape": "තිරස්",
  "Copies per subject": "එක් විෂයකට පිටපත්",
  "YOUR PRINT SUMMARY": "මුද්‍රණ සාරාංශය",
  "Each sticker · actual size": "එක් ස්ටිකරයක් · නියම ප්‍රමාණය",
  "On this page": "මෙම පිටුවේ",
  "Page capacity": "පිටුවක ධාරිතාව",
  "Total pages": "මුළු පිටු",
  "Before you print": "මුද්‍රණයට පෙර",
  "of": "න්",
  "Print A4 / Save PDF": "A4 මුද්‍රණය / PDF සුරකින්න",
  "Saved orders": "සුරැකි ඇණවුම්",
  "Clear order": "ඇණවුම හිස් කරන්න",
  "Export": "අපනයනය",
  "Open": "විවෘත කරන්න",
  "MILLIMETRE STICKERS": "මිලිමීටර් ස්ටිකර්",
  "Number Sticker Maker": "අංක ස්ටිකර් සාදන මෙවලම",
  "Build number ranges and school number sets.": "අංක පරාස සහ පාසල් අංක කට්ටල සාදන්න.",
  "Number style": "අංක ලියන ආකාරය",
  "Digits · 1, 2, 3": "ඉලක්කම් · 1, 2, 3",
  "English words · One, Two, Three": "ඉංග්‍රීසි වචන · One, Two, Three",
  "Sinhala words · එක, දෙක, තුන": "සිංහල වචන · එක, දෙක, තුන",
  "Number words are available for 0–20. Choose a range within that limit to generate word stickers.": "වචන ලෙස අංක 0–20 දක්වා ඇත. වචන ස්ටිකර් සෑදීමට එම සීමාවේ පරාසයක් තෝරන්න.",
  "Alphabet & Letter Maker": "අකුරු සහ හෝඩි සාදන මෙවලම",
  "English, numbers, Sinhala, words, and initials.": "ඉංග්‍රීසි, ඉලක්කම්, සිංහල, වචන සහ මුල් අකුරු.",
  "Mini Picture & Art Maker": "කුඩා පින්තූර සහ රූප සාදන මෙවලම",
  "Tiny original illustrations and your own art.": "කුඩා මුල් රූප සහ ඔබගේම රූප.",
  "Colour & Shape Sticker Maker": "වර්ණ සහ හැඩ ස්ටිකර් සාදන මෙවලම",
  "Plain shape labels or shapes with text.": "සරල හැඩ ලේබල් හෝ අකුරු සහිත හැඩ.",
  "Add text inside the shapes": "හැඩ ඇතුළට අකුරු එක් කරන්න",
  "Text inside each shape": "එක් එක් හැඩය ඇතුළත ඇති අකුරු",
  "Text is off by default. One line makes one sticker for each selected colour.": "පෙරනිමියෙන් අකුරු නොපෙන්වයි. එක් පේළියකින් තෝරාගත් සෑම වර්ණයකටම එක් ස්ටිකරයක් සෑදේ.",
  "Custom shape colour": "හැඩයේ අභිරුචි වර්ණය",
  "Add colour": "වර්ණය එක් කරන්න",
  "Use only this colour": "මෙම වර්ණය පමණක් භාවිතා කරන්න",
  "Reward Label Maker": "ප්‍රශංසා ලේබල් සාදන මෙවලම",
  "Friendly teacher praise in English or Sinhala.": "ඉංග්‍රීසි හෝ සිංහලෙන් ගුරු ප්‍රශංසා පණිවිඩ.",
  "Bulk A4 Print Builder": "A4 මුද්‍රණ කට්ටල සාදන මෙවලම",
  "Combine mixed labels, pictures, and shapes.": "විවිධ ලේබල්, පින්තූර සහ හැඩ එකතු කරන්න.",
  "Reopen, duplicate, rename, and delete orders.": "ඇණවුම් නැවත විවෘත, පිටපත්, නම් වෙනස් හෝ මකා දමන්න.",
  "Print this design": "මෙම සැලසුම මුද්‍රණය කරන්න",
  "Add to mixed A4 order": "මිශ්‍ර A4 ඇණවුමට එක් කරන්න",
  "Back to maker": "නිර්මාණ මෙවලමට ආපසු",
  "This maker design is saved separately. Printing here will not include items from your mixed A4 order.": "මෙම සැලසුම වෙනම සුරැකේ. මෙහි මුද්‍රණයට මිශ්‍ර A4 ඇණවුමේ අයිතම ඇතුළත් නොවේ.",
  "Print uses A4 pages at 100% / Actual Size. Check your printer margins with one test sheet.": "මුද්‍රණය 100% / නියම ප්‍රමාණයෙන් A4 පිටු භාවිත කරයි. පරීක්ෂණ පත්‍රයක් මුද්‍රණය කර මුද්‍රණ යන්ත්‍රයේ මායිම් පරීක්ෂා කරන්න.",
  "One line makes one sticker for each selected colour. Clear the field to make plain shapes.": "එක් පේළියකින් තෝරාගත් සෑම වර්ණයකටම එක් ස්ටිකරයක් සාදයි. සරල හැඩ සඳහා විස්තරය හිස් කරන්න.",
  "Retry download": "නැවත බාගත කිරීමට උත්සාහ කරන්න",
  "Saved paper deleted from this browser.": "සුරැකි ප්‍රශ්න පත්‍රය මෙම බ්‍රවුසරයෙන් මකා දමන ලදී.",
  "Display title updated. The PDF file itself was not changed.": "පෙන්වන නම යාවත්කාලීන කළා. PDF ගොනුව වෙනස් කළේ නැත.",
  "Add at least one sticker to the A4 builder before printing.": "මුද්‍රණයට පෙර A4 සැකසුමට අවම වශයෙන් එක් ස්ටිකරයක් එක් කරන්න.",
  "Saved locally": "මෙම උපාංගයේ සුරැකුණා",
  "Total": "එකතුව",
  "Import design JSON": "නිර්මාණ JSON ආයාත කරන්න",
  "MADE HERE, SAVED HERE": "මෙහි නිර්මාණය කර මෙහිම සුරකින්න",
  "No designs saved yet. Create your first sticker and it will be saved on this device.": "තවම නිර්මාණ සුරකා නැත. ඔබගේ පළමු ස්ටිකරය සාදන්න; එය මෙම උපාංගයේ සුරැකේ.",
  "Exported designs can be moved between browsers.": "අපනයනය කළ නිර්මාණ වෙනත් බ්‍රවුසර වෙත ගෙන යා හැකිය.",
  "Back to studio": "මැදිරියට ආපසු",
  Back: "ආපසු",
  "Click text to select · drag to move": "තෝරාගැනීමට අකුරු ක්ලික් කර · ගෙනයාමට ඇදගෙන යන්න",
  "Tap a line to edit it. Drag text and decorations right on the sticker.": "සංස්කරණයට පේළියක් තෝරන්න. ස්ටිකරය මතම අකුරු සහ සැරසිලි ඇදගෙන යන්න.",
  "Search the shop’s locally stored PDF sheets by Sinhala or English name, topic, or category.": "පොත්හලේ සුරැකි PDF පත්‍ර සිංහල හෝ ඉංග්‍රීසි නම, මාතෘකාව හෝ වර්ගය අනුව සොයන්න.",
  "Browse illustrations": "රූප බලන්න",
  "Grade 5": "5 ශ්‍රේණිය",
  "CV Builder": "CV සාදකය",
  "LOCAL · PRIVATE CV WORKSPACE": "දේශීය · පෞද්ගලික CV වැඩබිම",
  "Create a polished CV with a live preview. Your draft and photo stay in this browser.": "සජීවී පෙරදසුනක් සමඟ වෘත්තීය CV එකක් සාදන්න. ඔබගේ කෙටුම්පත සහ ඡායාරූපය මෙම බ්‍රවුසරයේම පවතී.",
  "Loading draft…": "කෙටුම්පත පූරණය වෙමින්…",
  "Saving locally…": "මෙම උපාංගයේ සුරකිමින්…",
  "Draft saved locally": "කෙටුම්පත මෙම උපාංගයේ සුරකින ලදී",
  "Saving CV…": "CV සුරකිමින්…",
  "Save CV": "CV සුරකින්න",
  "Save As New": "නව එකක් ලෙස සුරකින්න",
  "My Saved CVs": "මගේ සුරැකි CV",
  "My Saved CVs / සුරකින ලද CV": "මගේ සුරැකි CV / සුරකින ලද CV",
  "Saved privately on this device. Open a CV to continue editing it.": "මෙම උපාංගයේ පෞද්ගලිකව සුරකී. සංස්කරණය දිගටම කරගෙන යාමට CV එකක් විවෘත කරන්න.",
  "Search by CV or candidate name": "CV හෝ අයදුම්කරුගේ නම අනුව සොයන්න",
  "Sort by": "පිළිවෙළ",
  "Recently edited": "මෑතකදී සංස්කරණය කළ",
  "Recently created": "මෑතකදී සෑදූ",
  "saved": "සුරැකි",
  "No saved CVs match your search.": "ඔබගේ සෙවුමට ගැළපෙන සුරැකි CV නැත.",
  "No saved CVs yet. Use Save CV to add your first one.": "තවම සුරැකි CV නැත. පළමු එක එක් කිරීමට CV සුරකින්න.",
  "No candidate name": "අයදුම්කරුගේ නමක් නැත",
  "Edited": "සංස්කරණය කළේ",
  "Open / Edit": "විවෘත / සංස්කරණය",
  "New CV": "නව CV",
  Form: "පෝරමය",
  "Choose a template": "සැකිල්ලක් තෝරන්න",
  "Compare 24 distinct layouts. Your information and compatible text styling stay with you when switching.": "වෙනස් සැකිලි 24ක් සසඳා බලන්න. සැකිල්ල මාරු කළත් ඔබගේ තොරතුරු සහ ගැළපෙන අකුරු සැකසුම් සුරැකේ.",
  "Search templates or career types": "සැකිලි හෝ වෘත්තීය වර්ග සොයන්න",
  "Clear template search": "සැකිලි සෙවුම මකන්න",
  "Template categories": "සැකිලි වර්ග",
  "All Templates": "සියලු සැකිලි",
  "Students & Graduates": "සිසුන් සහ උපාධිධාරීන්",
  "IT & Technology": "තොරතුරු තාක්ෂණය",
  Healthcare: "සෞඛ්‍ය සේවා",
  Corporate: "ආයතනික",
  Creative: "නිර්මාණශීලී",
  "ATS-Friendly": "ATS පද්ධති සඳහා සුදුසු",
  "No templates match this category and search.": "මෙම වර්ගයට සහ සෙවුමට ගැළපෙන සැකිලි නැත.",
  "Photo supported": "ඡායාරූපය භාවිත කළ හැක",
  "No photo needed": "ඡායාරූපයක් අවශ්‍ය නැත",
  "ATS-friendly": "ATS පද්ධති සඳහා සුදුසු",
  "Select Template": "සැකිල්ල තෝරන්න",
  Selected: "තෝරා ඇත",
  "All careers": "සියලු වෘත්තීන්",
  "Business & management": "ව්‍යාපාර සහ කළමනාකරණය",
  "Software & engineering": "මෘදුකාංග සහ ඉංජිනේරු",
  "Research & education": "පර්යේෂණ සහ අධ්‍යාපනය",
  "Design & media": "සැලසුම් සහ මාධ්‍ය",
  "Online applications": "මාර්ගගත රැකියා අයදුම්පත්",
  "Experienced professionals": "පළපුරුදු වෘත්තිකයන්",
  "Senior leaders": "ජ්‍යෙෂ්ඨ නායකයන්",
  "Students & graduates": "සිසුන් සහ උපාධිධාරීන්",
  "Internships & traineeships": "පුහුණු සහ ආධුනික රැකියා",
  "Healthcare & health IT": "සෞඛ්‍ය සේවා සහ සෞඛ්‍ය තොරතුරු තාක්ෂණය",
  "Analytics & business intelligence": "දත්ත විශ්ලේෂණ සහ ව්‍යාපාර බුද්ධි අංශ",
  "Software engineering": "මෘදුකාංග ඉංජිනේරු",
  "Researchers & academics": "පර්යේෂකයන් සහ ශාස්ත්‍රඥයන්",
  "Business & professional roles": "ව්‍යාපාරික සහ වෘත්තීය තනතුරු",
  "Print & online applications": "මුද්‍රිත සහ මාර්ගගත අයදුම්පත්",
  "Design, UI/UX & multimedia": "සැලසුම්, UI/UX සහ බහුමාධ්‍ය",
  "Single column": "තනි තීරුව",
  Sidebar: "පැති තීරුව",
  "Colour sidebar": "වර්ණ පැති තීරුව",
  "Two columns": "තීරු දෙකක්",
  "Executive two-column": "විධායක තීරු දෙක",
  "Education-first": "අධ්‍යාපනයට ප්‍රමුඛත්වය",
  "Compact single column": "සංක්ෂිප්ත තනි තීරුව",
  "Clinical sidebar": "සෞඛ්‍ය සේවා පැති තීරුව",
  "Analytical two-column": "විශ්ලේෂණාත්මක තීරු දෙක",
  "Technical single column": "තාක්ෂණික තනි තීරුව",
  "Academic long-form": "දිගු ශාස්ත්‍රීය ආකෘතිය",
  "Portfolio two-column": "නිර්මාණ එකතුව සඳහා තීරු දෙක",
  "Balanced, clear and versatile.": "සමබර, පැහැදිලි සහ විවිධ වෘත්තීන්ට ගැළපේ.",
  "Formal navy and traditional headings.": "විධිමත් නිල් පැහැය සහ සාම්ප්‍රදායික මාතෘකා.",
  "Technical links and skills-forward layout.": "තාක්ෂණික සබැඳි සහ කුසලතාවලට ප්‍රමුඛ සැකසුම.",
  "Education and research emphasis.": "අධ්‍යාපනය සහ පර්යේෂණ සඳහා ප්‍රමුඛත්වය.",
  "Quiet monochrome with generous space.": "ඉඩකඩ සහිත සරල ඒකවර්ණ සැලසුම.",
  "Colourful sidebar and photo placement.": "වර්ණවත් පැති තීරුවක් සහ ඡායාරූප සැකසුමක්.",
  "ATS-Friendly Professional": "ATS පද්ධති සඳහා වෘත්තීය",
  "A clean, single-column structure for online applications.": "මාර්ගගත අයදුම්පත් සඳහා පැහැදිලි තනි තීරු සැකසුමක්.",
  "Two-Column Modern": "නවීන තීරු දෙක",
  "Main career story paired with a compact skills sidebar.": "ප්‍රධාන වෘත්තීය තොරතුරු සමඟ සංක්ෂිප්ත කුසලතා පැති තීරුවක්.",
  "Executive Leadership": "විධායක නායකත්වය",
  "Leadership profile with a prominent achievement-led header.": "ජයග්‍රහණ ඉස්මතු කරන ශීර්ෂයක් සහිත නායකත්ව පැතිකඩක්.",
  "Fresh Graduate": "නව උපාධිධාරී",
  "Education, projects and achievements take the lead.": "අධ්‍යාපනය, ව්‍යාපෘති සහ ජයග්‍රහණවලට ප්‍රමුඛත්වය.",
  "Internship Application": "පුහුණු රැකියා අයදුම්පත",
  "Compact objective, academic projects and skills.": "සංක්ෂිප්ත වෘත්තීය අරමුණ, අධ්‍යාපනික ව්‍යාපෘති සහ කුසලතා.",
  "Healthcare Professional": "සෞඛ්‍ය සේවා වෘත්තික",
  "Trustworthy clinical and healthcare experience layout.": "විශ්වාසනීය සායනික සහ සෞඛ්‍ය සේවා පළපුරුද්ද පෙන්වන සැකසුමක්.",
  "Data Analyst": "දත්ත විශ්ලේෂක",
  "Tools, measurable outcomes and project links up front.": "මෙවලම්, මැනිය හැකි ප්‍රතිඵල සහ ව්‍යාපෘති සබැඳි ඉස්මතු කරයි.",
  "Software Engineer": "මෘදුකාංග ඉංජිනේරු",
  "Recruiter-friendly technical profile and project details.": "බඳවාගැනීම් සඳහා පැහැදිලි තාක්ෂණික පැතිකඩක් සහ ව්‍යාපෘති විස්තර.",
  "Academic Researcher": "ශාස්ත්‍රීය පර්යේෂක",
  "A spacious, publication-oriented multi-page academic CV.": "ප්‍රකාශන සඳහා ඉඩකඩ සහිත බහු-පිටු ශාස්ත්‍රීය CV එකක්.",
  "Elegant Sidebar": "අලංකාර පැති තීරුව",
  "A refined information rail with a flexible main column.": "ප්‍රධාන තීරුවට නම්‍යශීලී ඉඩක් සහිත අලංකාර තොරතුරු පැති තීරුවක්.",
  "Minimalist Black & White": "සරල කළු සහ සුදු",
  "Ink-saving monochrome with clear typographic hierarchy.": "පැහැදිලි අකුරු ධුරාවලියක් සහිත තීන්ත ඉතිරි කරන ඒකවර්ණ සැලසුමක්.",
  "Creative Portfolio": "නිර්මාණශීලී කාර්ය එකතුව",
  "Selected work, portfolio links and a confident visual profile.": "තෝරාගත් නිර්මාණ, කාර්ය එකතු සබැඳි සහ කැපී පෙනෙන පැතිකඩක්.",
  "Personal Details": "පෞද්ගලික තොරතුරු",
  "Required fields are marked with an asterisk.": "අත්‍යවශ්‍ය තොරතුරු තරු ලකුණකින් පෙන්වා ඇත.",
  "Full name": "සම්පූර්ණ නම",
  "Professional title": "වෘත්තීය තනතුර",
  "Email address": "විද්‍යුත් තැපැල් ලිපිනය",
  "Phone number": "දුරකථන අංකය",
  Address: "ලිපිනය",
  "City and country": "නගරය සහ රට",
  "Professional summary / career objective": "වෘත්තීය සාරාංශය / වෘත්තීය අරමුණ",
  "Profile photo": "පැතිකඩ ඡායාරූපය",
  "JPG, PNG, WebP · maximum 8 MB": "JPG, PNG, WebP · උපරිම 8 MB",
  "Upload photo": "ඡායාරූපයක් උඩුගත කරන්න",
  "Replace photo": "ඡායාරූපය වෙනස් කරන්න",
  "Remove": "ඉවත් කරන්න",
  "Photo shape": "ඡායාරූපයේ හැඩය",
  Circle: "වෘත්තය",
  Education: "අධ්‍යාපනය",
  "Add qualifications, including current studies.": "දැනට හදාරන පාඨමාලාද ඇතුළුව අධ්‍යාපන සුදුසුකම් එක් කරන්න.",
  "Qualification or degree": "සුදුසුකම හෝ උපාධිය",
  Institution: "ආයතනය",
  "Start year": "ආරම්භක වර්ෂය",
  "End year / expected": "අවසන් වර්ෂය / අපේක්ෂිත",
  "Grade / GPA (optional)": "ශ්‍රේණිය / GPA (විකල්ප)",
  "Description (optional)": "විස්තරය (විකල්ප)",
  "Add Education": "අධ්‍යාපන තොරතුරු එක් කරන්න",
  "Work Experience": "සේවා පළපුරුද්ද",
  "Describe responsibilities and meaningful achievements.": "ඔබගේ වගකීම් සහ වැදගත් ජයග්‍රහණ විස්තර කරන්න.",
  "Job title": "රැකියා තනතුර",
  Company: "සමාගම",
  "I currently work here": "මම දැනට මෙහි සේවය කරමි",
  "Responsibilities and achievements": "වගකීම් සහ ජයග්‍රහණ",
  "Add Experience": "සේවා පළපුරුද්ද එක් කරන්න",
  Projects: "ව්‍යාපෘති",
  "Add personal, academic, or professional projects.": "පෞද්ගලික, අධ්‍යාපනික හෝ වෘත්තීය ව්‍යාපෘති එක් කරන්න.",
  "Project name": "ව්‍යාපෘතියේ නම",
  "Technologies used": "භාවිත කළ තාක්ෂණ",
  "Project URL (optional)": "ව්‍යාපෘති සබැඳිය (විකල්ප)",
  "GitHub URL (optional)": "GitHub සබැඳිය (විකල්ප)",
  "Add Project": "ව්‍යාපෘතියක් එක් කරන්න",
  "Skills & Languages": "කුසලතා සහ භාෂා",
  "Add skills one at a time. Press Enter to add each item.": "කුසලතා එක බැගින් එක් කරන්න. එක් එක් අයිතමය එක් කිරීමට Enter ඔබන්න.",
  "Technical skills": "තාක්ෂණික කුසලතා",
  "Soft skills": "මෘදු කුසලතා",
  Languages: "භාෂා",
  "Add": "එක් කරන්න",
  "Template Settings": "සැකිල්ලේ සැකසුම්",
  "Adjust your document appearance.": "ඔබගේ ලේඛනයේ පෙනුම සකස් කරන්න.",
  "Accent colour": "ප්‍රධාන වර්ණය",
  "Font family": "අකුරු වර්ගය",
  "Print this letter on A4": "මෙම අකුර A4 පිටුවක මුද්‍රණය කරන්න",
  "Type Sinhala letters": "සිංහල අකුරු ටයිප් කරන්න",
  "Add typed letters": "ටයිප් කළ අකුරු එක් කරන්න",
  "Type one or more Sinhala letters, separated by spaces or new lines, then add them to your A4 worksheet.": "හිස්තැන් හෝ නව පේළි යොදා සිංහල අකුරු එකක් හෝ කිහිපයක් ටයිප් කර A4 වැඩ පත්‍රයට එක් කරන්න.",
  "Enter at least one Sinhala letter before adding it to the Hodiya.": "හෝඩියට එක් කිරීමට පෙර අවම වශයෙන් එක් සිංහල අකුරක්වත් ටයිප් කරන්න.",
  "Use only Sinhala letters in this Hodiya input.": "මෙම හෝඩි ආදානයේ සිංහල අකුරු පමණක් භාවිතා කරන්න.",
  "My letters": "මගේ අකුරු",
  "Your typed Sinhala letters": "ඔබ ටයිප් කළ සිංහල අකුරු",
  "Paper size": "කඩදාසි ප්‍රමාණය",
  "Section order": "කොටස් පිළිවෙළ",
  "Move sections up or down to change the document order.": "ලේඛනයේ පිළිවෙළ වෙනස් කිරීමට කොටස් ඉහළට හෝ පහළට ගෙන යන්න.",
  "Reset template style": "සැකිල්ලේ පෙනුම මුල් තත්ත්වයට",
  "Live CV Preview": "සජීවී CV පෙරදසුන",
  "Download PDF": "PDF බාගන්න",
  "Print CV": "CV මුද්‍රණය කරන්න",
  "The browser print window opens. Select": "බ්‍රවුසරයේ මුද්‍රණ කවුළුව විවෘත වේ. තෝරන්න",
  "Save as PDF": "PDF ලෙස සුරකින්න",
  "to download a selectable PDF, or choose a printer.": "පෙළ තෝරාගත හැකි PDF ගොනුවක් බාගැනීමට, නැතිනම් මුද්‍රණ යන්ත්‍රයක් තෝරන්න.",
  "Loading document fonts…": "ලේඛනයේ අකුරු පූරණය වෙමින්…",
  "Please enter your full name.": "කරුණාකර ඔබගේ සම්පූර්ණ නම ඇතුළත් කරන්න.",
  "Enter a valid email address.": "වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.",
  "Enter a valid phone number.": "වලංගු දුරකථන අංකයක් ඇතුළත් කරන්න.",
  "Please correct the highlighted fields before creating your CV.": "CV එක සෑදීමට පෙර සලකුණු කළ තොරතුරු නිවැරදි කරන්න.",
  "Start a new CV": "නව CV එකක් ආරම්භ කරන්න",
  "Replace the current draft with a blank CV? Save it first if you need to keep these changes.": "වත්මන් කෙටුම්පත හිස් CV එකකින් ප්‍රතිස්ථාපනය කරන්නද? මෙම වෙනස්කම් තබා ගැනීමට අවශ්‍ය නම් පළමුව සුරකින්න.",
  "Open saved CV": "සුරැකි CV විවෘත කරන්න",
  "Clear the saved CV and start a new one? This cannot be undone.": "සුරැකි CV එක මකා නව එකක් ආරම්භ කරන්නද? මෙය ආපසු හැරවිය නොහැක.",
  "A new CV draft is ready.": "නව CV කෙටුම්පත සූදානම්.",
  "Could not clear the saved CV draft.": "සුරැකි CV කෙටුම්පත මකා දැමිය නොහැක.",
  "Header & Photo Layout": "ශීර්ෂකය සහ ඡායාරූප සැකසුම",
  "Keep a long name readable and make space for a profile photo.": "දිගු නමක් පැහැදිලිව පෙන්වා ඡායාරූපයට ඉඩ සලසන්න.",
  "Name block width · ": "නම සඳහා ඉඩ · ",
  "Space below name · ": "නමට පහළ පරතරය · ",
  "Fit name to one line when possible": "හැකි විට නම එක් පේළියකට ගැළපෙන්න සකසන්න",
  "Show profile photo": "පැතිකඩ ඡායාරූපය පෙන්වන්න",
  "Photo position": "ඡායාරූපයේ පිහිටීම",
  "Photo width · ": "ඡායාරූපයේ පළල · ",
  "Photo height · ": "ඡායාරූපයේ උස · ",
  "Gap to text · ": "අකුරු අතර පරතරය · ",
  "Above header": "ශීර්ෂකයට ඉහළින්",
  "Photo crop position": "ඡායාරූපය කැපෙන ස්ථානය",
  Top: "ඉහළ",
  Bottom: "පහළ",
  "Background colour": "පසුබිම් වර්ණය",
  "Border width · pt": "දාරයේ ඝනකම · pt",
  "Corner radius · pt": "කෙළවරේ වටය · pt",
  "Padding · pt": "ඇතුළත ඉඩ · pt",
  "Edit Preview Text": "පෙරදසුනේ පෙළ සංස්කරණය",
  "Select any text in the CV preview, then edit its content and appearance here.": "CV පෙරදසුනේ ඕනෑම පෙළක් තෝරා එහි අන්තර්ගතය සහ පෙනුම මෙහි සංස්කරණය කරන්න.",
  "Choose a text item in the preview to edit its content and independent style.": "අන්තර්ගතය සහ තනි හැඩතලය සංස්කරණය කිරීමට පෙරදසුනේ පෙළක් තෝරන්න.",
  "Selected in preview": "පෙරදසුනේ තෝරා ඇත",
  "Select to edit text and style": "පෙළ සහ හැඩතලය සංස්කරණය කිරීමට තෝරන්න",
  "Text content": "පෙළ අන්තර්ගතය",
  Basic: "මූලික",
  Advanced: "උසස්",
  "Font weight": "අකුරු ඝනකම",
  "Line height": "පේළි උස",
  "Letter spacing · pt": "අකුරු අතර පරතරය · pt",
  "Text width · %": "පෙළ පළල · %",
  "Top spacing · pt": "ඉහළ පරතරය · pt",
  "Bottom spacing · pt": "පහළ පරතරය · pt",
  "Text indent · pt": "පෙළ ඇතුල් පරතරය · pt",
  "Wrap text": "පෙළ පේළිවලට බෙදන්න",
  "Reset selected style": "තෝරාගත් හැඩතලය මුල් තත්ත්වයට",
  "Custom Text Sections": "අභිරුචි පෙළ කොටස්",
  "Add editable blocks to the CV and change their headings or text in the preview.": "CV එකට සංස්කරණය කළ හැකි කොටස් එක් කර පෙරදසුනේ මාතෘකා හෝ පෙළ වෙනස් කරන්න.",
  "Add text section": "පෙළ කොටසක් එක් කරන්න",
  "Remove custom section": "අභිරුචි කොටස ඉවත් කරන්න",
  "Remove this custom section and its text? This cannot be undone.": "මෙම අභිරුචි කොටස සහ පෙළ ඉවත් කරන්නද? මෙය ආපසු හැරවිය නොහැක.",
  "Custom section heading": "අභිරුචි කොටසේ මාතෘකාව",
  "Custom text block": "අභිරුචි පෙළ කොටස",
  "Additional Information": "අමතර තොරතුරු",
  "Regular": "සාමාන්‍ය",
  "Could not load your saved CV draft.": "සුරැකි CV කෙටුම්පත පූරණය කළ නොහැක.",
  "Could not save your CV draft locally.": "CV කෙටුම්පත මෙම උපාංගයේ සුරැකිය නොහැක.",
  "Please choose a JPG, PNG, or WebP photo.": "කරුණාකර JPG, PNG හෝ WebP ඡායාරූපයක් තෝරන්න.",
  "Photo must be 8 MB or smaller.": "ඡායාරූපය 8 MB හෝ ඊට අඩු විය යුතුය.",
  "Could not prepare the CV for print or PDF.": "CV මුද්‍රණයට හෝ PDF සෑදීමට සූදානම් කළ නොහැක.",
  "Modern Professional": "නවීන වෘත්තීය",
  "Corporate Classic": "සම්භාව්‍ය ආයතනික",
  "IT & Software Developer": "තොරතුරු තාක්ෂණ සහ මෘදුකාංග සංවර්ධක",
  "Academic & Research": "අධ්‍යාපනික සහ පර්යේෂණ",
  "Elegant Minimal": "සරල සහ අලංකාර",
  "Creative Professional": "නිර්මාණශීලී වෘත්තීය",
  "Modern Navy Professional": "නවීන නේවි නිල් වෘත්තීය",
  "Minimal Professional": "අවම වෘත්තීය",
  "Modern Developer": "නවීන මෘදුකාංග සංවර්ධක",
  "Elegant Corporate": "අලංකාර ආයතනික",
  "Modern Sidebar": "නවීන පැති තීරුව",
  "Premium Minimalist": "ප්‍රිමියම් අවම සැලසුම",
  "Professional Blue": "වෘත්තීය නිල්",
  "Modern Outline": "නවීන දළ සටහන",
  "Executive Stripe": "විධායක තීරුව",
  "Staff Identity": "කාර්ය මණ්ඩල හැඳුනුම",
  "School Classic": "සම්භාව්‍ය පාසල් සැලසුම",
  "Tech Grid": "තාක්ෂණික ජාලය",
  "Circuit Edge": "පරිපථ අලංකාරය",
  "Digital Wave": "ඩිජිටල් තරංගය",
  "Code Minimal": "අවම කේත සැලසුම",
  "AI Geometry": "AI ජ්‍යාමිතික සැලසුම",
  "Plain White": "සරල සුදු",
  "Rounded Classic": "වටකුරු සම්භාව්‍ය",
  "Elegant Double Border": "අලංකාර ද්විත්ව මායිම",
  "Minimal Monochrome": "අවම කළු-සුදු",
  "Corner Accent": "කෙළවරේ අලංකාරය",
  "Soft Pastel": "මෘදු පැස්ටල්",
  "Gradient Flow": "වර්ණ ප්‍රවාහය",
  "Geometric Bloom": "ජ්‍යාමිතික මල් රටාව",
  "Botanical Line": "ශාක රේඛා රටාව",
  "Creative Layers": "නිර්මාණාත්මක ස්ථර",
  "Student Name": "සිසුවාගේ නම",
  "Could not load the local paper library.": "දේශීය ප්‍රශ්න පත්‍ර පුස්තකාලය පූරණය කළ නොහැක.",
  "Could not search the supported sources.": "සහාය දක්වන මූලාශ්‍ර සෙවිය නොහැක.",
  "Enter a subject before searching.": "සෙවීමට පෙර විෂයක් ඇතුළත් කරන්න.",
  "Choose Question Paper, Marking Scheme, or both.": "ප්‍රශ්න පත්‍රය, ලකුණු දීමේ පටිපාටිය හෝ දෙකම තෝරන්න.",
  "Nothing here just yet": "දැනට මෙහි කිසිවක් නැත",
  "New sticker": "නව ස්ටිකරය",
  "Create a name sticker": "නම සහිත ස්ටිකරයක් සාදන්න",
  "Private to this browser · your latest 10 show in Recent designs.": "මෙම බ්‍රවුසරයේ පමණක් සුරැකේ · අලුත්ම නිර්මාණ 10 මෑත නිර්මාණවල පෙන්වයි.",
  "A few details, a lovely design, and they’re ready for school.": "විස්තර කිහිපයක් සහ ලස්සන සැලසුමක්—පාසලට සූදානම්.",
  "Works offline on this device": "මෙම උපාංගයේ නොබැඳිව ක්‍රියා කරයි",
  "Local workspace": "දේශීය වැඩබිම",
  "Just for your bookshop": "ඔබගේ පොත්හල සඳහාම",
  "MADE WITH A LITTLE EXTRA LOVE": "ආදරයෙන් නිර්මාණය කළ",
  "Little labels.": "පුංචි ලේබල්.",
  "Big school-day": "පාසල් දිවියට",
  "smiles.": "සිනහවක්.",
  "Make a name sticker that feels like theirs. Personal, colourful and ready to print in just a few clicks.": "දරුවාටම ගැළපෙන නම සහිත ස්ටිකරයක්—පෞද්ගලික, වර්ණවත්, මුද්‍රණයට සූදානම්.",
  "Pick a happy starting point": "ලස්සන ආරම්භයක් තෝරන්න",
  "A favourite style, ready to make your own.": "ඔබට කැමති සැලසුමක් තෝරාගෙන ඔබේම එකක් සාදන්න.",
  "Recently loved": "මෑතකදී භාවිත කළ",
  "Pick up where you left off.": "ඔබ නතර කළ තැනින් ඉදිරියට යන්න.",
  "See recent": "මෑත නිර්මාණ බලන්න",
  "Your designs will show up here as you make them.": "ඔබ සාදන නිර්මාණ මෙහි පෙන්වනු ඇත.",
  "Ready when you are ✨": "ඔබ සූදානම් වූ විට අපත් සූදානම් ✨",
  "Your little toolkit": "ඔබගේ කුඩා මෙවලම් එකතුව",
  "PNG illustration library": "PNG රූප පුස්තකාලය",
  "Add your own artwork": "ඔබේම රූප එක් කරන්න",
  "A little print tip": "මුද්‍රණයට කුඩා උපදෙසක්",
  "Choose “Actual size” in your print dialog so every sticker comes out just right.": "ස්ටිකරයේ නියම ප්‍රමාණය ලබාගැනීමට මුද්‍රණයේදී “Actual size” තෝරන්න.",
  "See print guide": "මුද්‍රණ උපදෙස් බලන්න",
  "A LITTLE BIT OF MAGIC": "පුංචි මැජික් එකක්",
  "Choose their favourite": "කැමතිම සැලසුම තෝරන්න",
  "Let’s make a name sticker": "නම සහිත ස්ටිකරයක් සාදමු",
  "Details": "විස්තර",
  "Make it yours": "ඔබේම එකක් කරන්න",
  "Sticker details": "ස්ටිකරයේ විස්තර",
  "Student name": "සිසුවාගේ නම",
  "School name": "පාසලේ නම",
  "Grade": "ශ්‍රේණිය",
  "Subject": "විෂය",
  "School": "පාසල",
  "optional": "අත්‍යවශ්‍ය නොවේ",
  "Sinhala, English, or mixed text": "සිංහල, ඉංග්‍රීසි හෝ භාෂා දෙකෙන්ම",
  "Copies for each selected subject": "තෝරාගත් එක් එක් විෂයට පිටපත්",
  "For example, 4 subjects × 2 copies = 8 stickers. The sheet continues onto more A4 pages when needed.": "උදාහරණයක් ලෙස, විෂය 4 × පිටපත් 2 = ස්ටිකර් 8යි. අවශ්‍ය නම් තවත් A4 පිටු භාවිත වේ.",
  "Pick a style": "සැලසුමක් තෝරන්න",
  "You can change it later. Current selection is highlighted.": "පසුවත් වෙනස් කළ හැකිය. දැන් තෝරා ඇති සැලසුම උද්දීපනය කර ඇත.",
  "See the lovely details": "පෙරදසුන බලන්න",
  "Preview updates as you enter details and change styles.": "විස්තර හෝ සැලසුම වෙනස් කරන විට පෙරදසුන යාවත්කාලීන වේ.",
  "Type it just as they do": "ඔවුන් ලියන ආකාරයටම ලියන්න",
  "Sinhala Unicode keyboards work beautifully. We keep every character exactly as typed.": "සිංහල යතුරුපුවරුවෙන් ස්වාභාවිකව ටයිප් කරන්න. ඔබ ඇතුළත් කරන අකුරු ඒ අයුරින්ම තබාගනිමු.",
  "Generate my sticker": "මගේ ස්ටිකරය සාදන්න",
  "All tools": "සියලු මෙවලම්",
  "LOCAL DESIGN · TRUE PRINT SIZE": "දේශීය සැලසුම · නියම මුද්‍රණ ප්‍රමාණය",
  "Make small stickers and print mixed batches at their requested physical size.": "කුඩා ස්ටිකර් සාදා නියමිත ප්‍රමාණයෙන් මුද්‍රණය කරන්න.",
  "FOR YOUR EVERYDAY BOOKSHOP ORDERS": "ඔබගේ දෛනික පොත්හල් ඇණවුම් සඳහා",
  "Little labels, in any size.": "ඕනෑම ප්‍රමාණයක පුංචි ලේබල්.",
  "Create numbers, letters, pictures, shapes, reward notes, or custom labels—then combine everything into an accurately sized A4 print run.": "අංක, අකුරු, පින්තූර, හැඩතල, තෑගි ලේබල් හෝ වෙනත් ලේබල් සාදා නියමිත ප්‍රමාණයෙන් A4 පත්‍රයක මුද්‍රණය කරන්න.",
  "Start a print order": "මුද්‍රණ ඇණවුමක් අරඹන්න",
  "Open tool": "මෙවලම විවෘත කරන්න",
  "Recently used custom designs": "මෑතකදී භාවිත කළ අභිරුචි සැලසුම්",
  "The latest 10 are shown here; older designs stay saved.": "අලුත්ම සැලසුම් 10 මෙහි පෙන්වයි. පැරණි සැලසුම්ද සුරැකී ඇත.",
  "See saved designs": "සුරැකි සැලසුම් බලන්න",
  "No custom print orders yet.": "තවම අභිරුචි මුද්‍රණ ඇණවුම් නැත.",
  "Choose a maker to begin.": "ආරම්භ කිරීමට නිර්මාණ මෙවලමක් තෝරන්න.",
  "Saved Custom Designs": "සුරැකි අභිරුචි සැලසුම්",
  "Stored locally in IndexedDB; deleting an entry only removes that custom design.": "මෙම උපාංගයේ IndexedDB තුළ සුරකී. මකා දැමූ විට එම සැලසුම පමණක් ඉවත් වේ.",
  "No saved custom designs yet": "තවම අභිරුචි සැලසුම් සුරකා නැත",
  "Generate stickers and add them to your A4 builder. Your order is saved on this device automatically.": "ස්ටිකර් සාදා A4 ඇණවුමට එක් කරන්න. ඔබගේ ඇණවුම ස්වයංක්‍රීයව මෙම උපාංගයේ සුරැකේ.",
  "Create a print order": "මුද්‍රණ ඇණවුමක් සාදන්න",
  "Search results": "සෙවුම් ප්‍රතිඵල",
  "Clear results": "ප්‍රතිඵල මකන්න",
  "Open source": "මූලාශ්‍රය විවෘත කරන්න",
  "Published PDF:": "ප්‍රකාශිත PDF:",
  "Examination": "විභාගය",
  "Year": "වර්ෂය",
  "Medium": "මාධ්‍යය",
  "Paper type": "ප්‍රශ්න පත්‍ර වර්ගය",
  "Subject name": "විෂයේ නම",
  "Other subject…": "වෙනත් විෂයක්…",
  "Enter the subject to search": "සෙවීමට විෂය ඇතුළත් කරන්න",
  "EXAM RESOURCES · LOCAL LIBRARY": "විභාග සම්පත් · දේශීය පුස්තකාලය",
  "Search supported public catalogs and automatically save verified direct PDFs to this browser's local library.": "සහාය දක්වන පොදු නාමාවලි සොයා, පරීක්ෂා කළ PDF මෙම බ්‍රවුසරයේ පුස්තකාලයට සුරකින්න.",
  "IndexedDB library · this browser": "මෙම බ්‍රවුසරයේ IndexedDB පුස්තකාලය",
  "Exact source matches are downloaded, checked, and saved automatically.": "නිවැරදිව ගැළපෙන මූලාශ්‍ර බාගත කර පරීක්ෂා කර ස්වයංක්‍රීයව සුරකියි.",
  "Automatic downloads are limited to direct PDFs listed by the official Department catalog and only when its published metadata exactly matches every selected field. The Department currently omits subject names from many O/L/A/L entries, so those are marked for manual download instead of guessing. No login, CAPTCHA, or access restriction is bypassed.": "නිල විභාග දෙපාර්තමේන්තු නාමාවලියේ සෘජු PDF සහ තෝරාගත් සියලු විස්තර නිවැරදිව ගැළපෙන අවස්ථාවල පමණක් ස්වයංක්‍රීයව බාගත කරයි. බොහෝ O/L සහ A/L වාර්තාවල විෂය නම නොමැති බැවින් අනුමාන නොකර අතින් බාගත කළ යුතු බව පෙන්වයි. පිවිසුම්, CAPTCHA හෝ වෙනත් සීමා මඟහැරීමක් සිදු නොකරයි.",
  "Other subject": "වෙනත් විෂයක්",
  "PDF ·": "PDF ·",
  "Print requested": "මුද්‍රණයට විවෘත කළා",
  "Show more (": "තවත් පෙන්වන්න (",
  "Try again": "නැවත උත්සාහ කරන්න",
  "The PDF response was not a valid PDF file.": "ලැබුණු ගොනුව වලංගු PDF ගොනුවක් නොවේ.",
  "Searching Sources…": "මූලාශ්‍ර සොයමින්…",
  "Downloading PDF…": "PDF බාගත කරමින්…",
  "Error": "දෝෂයකි",
  "Success": "සාර්ථකයි",
  "Something went wrong": "යම් ගැටලුවක් ඇති වුණා",
  "Close notification": "දැනුම්දීම වසන්න",
  "Switch to English": "ඉංග්‍රීසියට මාරු වන්න",
  "සිංහලට මාරු වන්න": "ඉංග්‍රීසියට මාරු වන්න"
};

const en: Record<string, string> = {
  "සිංහල": "Sinhala",
  "ඉංග්‍රීසි": "English",
  "දෙමළ": "Tamil",
  "සියල්ල": "All"
};

const sinhalaPatterns: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
  [/^Delete “(.+)” from this device\? This cannot be undone\.$/u, match => `මෙම උපාංගයෙන් “${match[1]}” මකා දමන්නද? මෙය නැවත හැරවිය නොහැක.`],
  [/^Delete “(.+)” from this browser's paper library\?$/u, match => `මෙම බ්‍රවුසරයේ ප්‍රශ්න පත්‍ර පුස්තකාලයෙන් “${match[1]}” මකා දමන්නද?`],
  [/^Delete template “(.+)”\?$/u, match => `“${match[1]}” සැකිල්ල මකා දමන්නද?`],
  [/^Remove (.+) from your library\? Designs that use it will need the file added again before printing\.$/u, match => `ඔබගේ පුස්තකාලයෙන් ${match[1]} ඉවත් කරන්නද? එය භාවිත කරන සැලසුම් මුද්‍රණයට පෙර එම ගොනුව නැවත එක් කළ යුතුය.`],
  [/^Remove (.+) from this grade band\?$/u, match => `මෙම ශ්‍රේණි කාණ්ඩයෙන් ${match[1]} ඉවත් කරන්නද?`],
  [/^Remove all stickers from this print order\?$/u, () => "මෙම මුද්‍රණ ඇණවුමේ ඇති සියලුම ස්ටිකර් ඉවත් කරන්නද?"],
  [/^Rename (.+)$/u, match => `${match[1]} නම වෙනස් කරන්න`],
  [/^Delete (.+)$/u, match => `${match[1]} මකන්න`],
  [/^Preview (.+)$/u, match => `${match[1]} පෙරදසුන`],
  [/^Remove (.+)$/u, match => `${match[1]} ඉවත් කරන්න`],
  [/^LIVE PREVIEW · (.+)$/u, match => `සජීවී පෙරදසුන · ${match[1]}`]
];

const tamilPatterns: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
  [/^Delete “(.+)” from this device\? This cannot be undone\.$/u, match => `“${match[1]}” என்பதை இந்தச் சாதனத்திலிருந்து நீக்கவா? இதை மீட்டெடுக்க முடியாது.`],
  [/^Delete “(.+)” from this browser's paper library\?$/u, match => `“${match[1]}” என்பதை இந்த உலாவியின் வினாத்தாள் நூலகத்திலிருந்து நீக்கவா?`],
  [/^Delete template “(.+)”\?$/u, match => `“${match[1]}” மாதிரியை நீக்கவா?`],
  [/^Remove (.+) from this grade band\?$/u, match => `${match[1]} என்பதை இந்தத் தரப் பிரிவிலிருந்து நீக்கவா?`],
  [/^Decrease (.+) copies$/u, match => `${match[1]} பிரதிகளைக் குறை`],
  [/^Increase (.+) copies$/u, match => `${match[1]} பிரதிகளை அதிகரி`],
  [/^Copies for (.+)$/u, match => `${match[1]} பாடத்திற்கான பிரதிகள்`],
  [/^Design for (.+)$/u, match => `${match[1]} பாடத்திற்கான வடிவமைப்பு`],
  [/^Choose (.+)$/u, match => `${translateText(match[1], "ta")} என்பதைத் தேர்ந்தெடு`],
  [/^Rename (.+)$/u, match => `${match[1]} பெயரை மாற்று`],
  [/^Delete (.+)$/u, match => `${match[1]} என்பதை நீக்கு`],
  [/^Preview (.+)$/u, match => `${match[1]} முன்னோட்டம்`],
  [/^Remove (.+)$/u, match => `${match[1]} என்பதை அகற்று`],
  [/^LIVE PREVIEW · (.+)$/u, match => `நேரடி முன்னோட்டம் · ${match[1]}`],
  [/^Grade (\d+) ideas$/u, match => `தரம் ${match[1]} பாடப் பரிந்துரைகள்`],
  [/^Grade (\d+(?:\s*[–-]\s*\d+)?)$/u, match => `தரம் ${match[1]}`],
  [/^Page (\d+)(?: of (\d+))?$/u, match => `பக்கம் ${match[1]}${match[2] ? ` / ${match[2]}` : ""}`],
  [/^(\d+)\s*×\s*(\d+) mm$/u, match => `${match[1]} × ${match[2]} மிமீ`]
];

const tamilSinhalaLabels = new Map(Object.entries(si).flatMap(([source, sinhala]) =>
  /[\u0D80-\u0DFF]/u.test(sinhala) && Object.hasOwn(tamilUi, source) ? [[sinhala, tamilUi[source]]] : []
));

function translateText(value: string, language: AppLanguage): string {
  if (language === "en") return en[value] ?? value;
  const trimmed = value.trim();
  if (language === "ta") {
    const source = Object.hasOwn(en, trimmed) ? en[trimmed] : trimmed;
    const translation = Object.hasOwn(tamilUi, trimmed) ? tamilUi[trimmed]
      : Object.hasOwn(tamilUi, source) ? tamilUi[source]
        : tamilSinhalaLabels.get(trimmed);
    if (translation) return value.replace(trimmed, () => translation);
    for (const [pattern, format] of tamilPatterns) {
      const match = trimmed.match(pattern);
      if (match) return value.replace(trimmed, () => format(match));
    }
    return value;
  }
  const translated = si[trimmed];
  if (translated) return value.replace(trimmed, translated);
  for (const [pattern, format] of sinhalaPatterns) {
    const match = trimmed.match(pattern);
    if (match) return value.replace(trimmed, format(match));
  }
  return value;
}

export function translateUiText(value: string, language: AppLanguage): string {
  return translateText(value, language);
}

function localizedNode(node: ReactNode, language: AppLanguage): ReactNode {
  if (typeof node === "string") return translateText(node, language);
  if (typeof node === "number" || node === null || node === undefined || typeof node === "boolean") return node;
  if (Array.isArray(node)) return Children.map(node, child => localizedNode(child, language));
  if (!isValidElement(node)) return node;

  const element = node as React.ReactElement<Record<string, unknown>>;
  if (element.props.translate === "no") return node;
  const className = typeof element.props.className === "string" ? element.props.className : "";
  if (/(?:^|\s)(?:print-only|print-sheet|print-sticker|custom-print-page|sticker-canvas|preview-sticker|cv-print-root|kids-worksheet-page|document-paper|a4-notice-paper|hodiya-print-root)(?:\s|$)/.test(className)) return node;
  const props: Record<string, unknown> = { ...element.props };
  for (const attribute of ["placeholder", "title", "aria-label", "aria-description"]) {
    const value = props[attribute];
    if (typeof value === "string") props[attribute] = translateText(value, language);
  }
  if (element.type === "option" && props.value === undefined && typeof props.children === "string") {
    props.value = props.children;
  }
  const children = "children" in props ? localizedNode(props.children as ReactNode, language) : undefined;
  return cloneElement(element, props, children);
}

const LanguageContext = createContext<{
  language: AppLanguage;
  theme: AppTheme;
  selectLanguage: (language: AppLanguage) => void;
  toggleTheme: () => void;
  setScope: (scope: string) => void;
}>({
  language: "si",
  theme: "dark",
  selectLanguage: () => undefined,
  toggleTheme: () => undefined,
  setScope: () => undefined
});

export function AppLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<AppLanguage>("si");
  const [theme, setTheme] = useState<AppTheme>("dark");
  const [scope, setScope] = useState("global");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const scoped = localStorage.getItem(`${LANGUAGE_KEY}:${scope}`);
        const stored = scoped === "ta" || scoped === "en" || scoped === "si" ? scoped : localStorage.getItem(LANGUAGE_KEY);
        setLanguage(stored === "en" || stored === "ta" ? stored : "si");
      } catch (error) {
        console.error("Could not read the saved application language.", error);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [scope]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(`${THEME_KEY}:${scope}`) ??
        (scope === "global" ? null : localStorage.getItem(`${THEME_KEY}:global`));
      window.setTimeout(() => setTheme(stored === "light" ? "light" : "dark"), 0);
    } catch (error) {
      console.error("Could not read the saved application theme.", error);
    }
  }, [scope]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => ({
    language,
    theme,
    setScope,
    toggleTheme: () => {
      const next = theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(`${THEME_KEY}:${scope}`, next);
        setTheme(next);
      } catch (error) {
        console.error("Could not save the application theme.", error);
        setTheme(next);
      }
    },
    selectLanguage: (next: AppLanguage) => {
      try {
        localStorage.setItem(`${LANGUAGE_KEY}:${scope}`, next);
        if (scope === "global") localStorage.setItem(LANGUAGE_KEY, next);
        setLanguage(next);
      } catch (error) {
        console.error("Could not save the application language.", error);
        setLanguage(next);
      }
    }
  }), [language, scope, theme]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useAppLanguage() {
  return useContext(LanguageContext);
}

export function LanguageToggle() {
  const { language, selectLanguage } = useAppLanguage();
  const label = language === "si" ? "භාෂාව" : translateUiText("Language", language);
  return <label className="language-select" data-trial-allow>
    <Languages size={16} aria-hidden="true"/>
    <select value={language} aria-label={label} onChange={event => selectLanguage(event.target.value as AppLanguage)}>
      <option value="si" lang="si">සිංහල</option>
      <option value="en" lang="en">English</option>
      <option value="ta" lang="ta">தமிழ்</option>
    </select>
    <ChevronDown size={13} aria-hidden="true"/>
  </label>;
}

export function ThemeToggle() {
  const { language, theme, toggleTheme } = useAppLanguage();
  const nextMode = theme === "dark"
    ? (language === "si" ? "ආලෝක තේමාවට මාරු වන්න" : translateUiText("Switch to light mode", language))
    : (language === "si" ? "අඳුරු තේමාවට මාරු වන්න" : translateUiText("Switch to dark mode", language));
  return <button type="button" className="theme-toggle" data-trial-allow aria-label={nextMode} title={nextMode} onClick={toggleTheme}>
    {theme === "dark" ? <Sun size={16}/> : <Moon size={16}/>}
    <span>{theme === "dark" ? (language === "si" ? "අඳුරු" : translateUiText("Dark", language)) : (language === "si" ? "ආලෝක" : translateUiText("Light", language))}</span>
  </button>;
}

export function LocalizedUi({ children }: { children: ReactNode }) {
  const { language } = useAppLanguage();
  return <>{Children.map(children, child => localizedNode(child, language))}</>;
}
