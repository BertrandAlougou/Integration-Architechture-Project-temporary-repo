// frontend/src/app/bonus-sheet/bonus-sheet.component.ts
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-bonus-sheet',
    templateUrl: './bonus-sheet.component.html',
    styleUrls: ['./bonus-sheet.component.css']
})
export class BonusSheetComponent implements OnInit {
    bonusData: any;
    salesmanId: string = "";

    constructor(private http: HttpClient, private route: ActivatedRoute) { }

    ngOnInit(): void {
        this.route.params.subscribe(params => {
            this.salesmanId = params['sid'];
            this.fetchBonusData();
        });
    }

    fetchBonusData(): void {
        this.http.get(`/salesman/${this.salesmanId}/bonus`).subscribe(data => {
            this.bonusData = data;
        });
    }
}
